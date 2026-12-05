import maplibregl from 'maplibre-gl';
import { useEffect, useRef, useState } from 'react';
import { DHAKA_CENTER } from '../../lib/geo';
import type { PriorityBand, Report, ReportLocation } from '../../lib/types';

const OPENFREEMAP_STYLE = 'https://tiles.openfreemap.org/styles/positron';

const OSM_FALLBACK_STYLE: maplibregl.StyleSpecification = {
  version: 8,
  sources: {
    osm: {
      type: 'raster',
      tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
      tileSize: 256,
      attribution: '© OpenStreetMap contributors',
    },
  },
  layers: [
    {
      id: 'osm-tiles',
      type: 'raster',
      source: 'osm',
      minzoom: 0,
      maxzoom: 19,
    },
  ],
};

const BAND_HEX: Record<PriorityBand, string> = {
  low: '#3F8F7B',
  medium: '#C9923A',
  high: '#C4533F',
};

const BAND_SYMBOL: Record<PriorityBand, string> = {
  low: '●',
  medium: '▲',
  high: '◆',
};

interface MapViewProps {
  reports?: Report[];
  selectedId?: string;
  onSelectReport?: (report: Report) => void;
  pickerLocation?: ReportLocation | null;
  onPickLocation?: (loc: ReportLocation) => void;
  hotspotMode?: boolean;
  className?: string;
}

export function MapView({
  reports = [],
  selectedId,
  onSelectReport,
  pickerLocation,
  onPickLocation,
  hotspotMode = false,
  className = 'h-full w-full',
}: MapViewProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);
  const pickerMarkerRef = useRef<maplibregl.Marker | null>(null);
  const [mapReady, setMapReady] = useState(false);

  // Initialize MapLibre once
  useEffect(() => {
    if (!containerRef.current) return;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: OPENFREEMAP_STYLE,
      center: [
        pickerLocation?.lng ?? DHAKA_CENTER.lng,
        pickerLocation?.lat ?? DHAKA_CENTER.lat,
      ],
      zoom: pickerLocation ? 15 : 12.2,
      attributionControl: { compact: true },
    });

    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');

    map.on('load', () => {
      setMapReady(true);
    });

    // If external vector style fails (e.g. network/CSP), fall back to OSM raster tiles
    let fellBack = false;
    map.on('error', () => {
      if (!fellBack) {
        fellBack = true;
        map.setStyle(OSM_FALLBACK_STYLE);
      }
      setMapReady(true);
    });

    mapRef.current = map;

    return () => {
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      pickerMarkerRef.current?.remove();
      pickerMarkerRef.current = null;
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Handle tap-to-place in picker mode
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !onPickLocation) return;

    const handleClick = (e: maplibregl.MapMouseEvent) => {
      onPickLocation({
        lat: Number(e.lngLat.lat.toFixed(6)),
        lng: Number(e.lngLat.lng.toFixed(6)),
        source: 'manual',
      });
    };

    map.on('click', handleClick);
    return () => {
      map.off('click', handleClick);
    };
  }, [onPickLocation]);

  // Render draggable picker pin
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !onPickLocation) return;

    if (!pickerLocation) {
      pickerMarkerRef.current?.remove();
      pickerMarkerRef.current = null;
      return;
    }

    if (!pickerMarkerRef.current) {
      const el = document.createElement('div');
      el.className = 'ag-picker-pin';
      el.style.width = '30px';
      el.style.height = '30px';
      el.style.borderRadius = '50% 50% 50% 14%';
      el.style.transform = 'rotate(-45deg)';
      el.style.backgroundColor = '#2A77AB';
      el.style.border = '3px solid #F8FBFE';
      el.style.boxShadow = '0 6px 18px rgba(18,51,74,0.35)';
      el.style.cursor = 'grab';

      const marker = new maplibregl.Marker({ element: el, draggable: true })
        .setLngLat([pickerLocation.lng, pickerLocation.lat])
        .addTo(map);

      marker.on('dragend', () => {
        const ll = marker.getLngLat();
        onPickLocation({
          lat: Number(ll.lat.toFixed(6)),
          lng: Number(ll.lng.toFixed(6)),
          source: 'manual',
        });
      });

      pickerMarkerRef.current = marker;
    } else {
      pickerMarkerRef.current.setLngLat([pickerLocation.lng, pickerLocation.lat]);
    }

    map.easeTo({
      center: [pickerLocation.lng, pickerLocation.lat],
      duration: 250,
    });
  }, [pickerLocation, onPickLocation]);

  // Render report pins or hotspot clusters
  useEffect(() => {
    const map = mapRef.current;
    if (!map || onPickLocation) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    if (hotspotMode) {
      // Simple grid clustering in --lagoon with varying opacity (no rainbow heatmap)
      const buckets = new Map<string, { lat: number; lng: number; count: number }>();
      for (const r of reports) {
        const key = `${r.location.lat.toFixed(2)},${r.location.lng.toFixed(2)}`;
        const existing = buckets.get(key);
        if (existing) {
          existing.lat = (existing.lat * existing.count + r.location.lat) / (existing.count + 1);
          existing.lng = (existing.lng * existing.count + r.location.lng) / (existing.count + 1);
          existing.count += 1;
        } else {
          buckets.set(key, { lat: r.location.lat, lng: r.location.lng, count: 1 });
        }
      }

      for (const bucket of buckets.values()) {
        const size = Math.min(64, 28 + bucket.count * 7);
        const opacity = Math.min(0.85, 0.25 + bucket.count * 0.12);
        const el = document.createElement('div');
        el.style.width = `${size}px`;
        el.style.height = `${size}px`;
        el.style.borderRadius = '999px';
        el.style.backgroundColor = `rgba(42, 119, 171, ${opacity})`;
        el.style.border = '2px solid rgba(248, 251, 254, 0.85)';
        el.style.color = '#FFFFFF';
        el.style.display = 'flex';
        el.style.alignItems = 'center';
        el.style.justifyContent = 'center';
        el.style.fontWeight = '600';
        el.style.fontSize = '13px';
        el.textContent = String(bucket.count);

        const marker = new maplibregl.Marker({ element: el })
          .setLngLat([bucket.lng, bucket.lat])
          .addTo(map);
        markersRef.current.push(marker);
      }
      return;
    }

    for (const report of reports) {
      const isSelected = report.id === selectedId;
      const color = BAND_HEX[report.priority.band];

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.ariaLabel = `${report.areaName ?? report.id}: ${report.priority.band}`;
      btn.style.width = isSelected ? '32px' : '26px';
      btn.style.height = isSelected ? '32px' : '26px';
      btn.style.borderRadius = '50% 50% 50% 14%';
      btn.style.transform = 'rotate(-45deg)';
      btn.style.backgroundColor = color;
      btn.style.border = isSelected ? '3px solid #12334A' : '2px solid #F8FBFE';
      btn.style.boxShadow = '0 4px 12px rgba(18,51,74,0.28)';
      btn.style.display = 'flex';
      btn.style.alignItems = 'center';
      btn.style.justifyContent = 'center';
      btn.style.cursor = 'pointer';
      btn.style.color = '#FFFFFF';
      btn.style.fontSize = '10px';

      const inner = document.createElement('span');
      inner.style.transform = 'rotate(45deg)';
      inner.textContent = BAND_SYMBOL[report.priority.band];
      btn.appendChild(inner);

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        onSelectReport?.(report);
      });

      const marker = new maplibregl.Marker({ element: btn })
        .setLngLat([report.location.lng, report.location.lat])
        .addTo(map);

      markersRef.current.push(marker);
    }
  }, [reports, selectedId, onSelectReport, onPickLocation, hotspotMode, mapReady]);

  // Center on selected report when changed
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedId) return;
    const found = reports.find((r) => r.id === selectedId);
    if (found) {
      map.easeTo({
        center: [found.location.lng, found.location.lat],
        duration: 250,
      });
    }
  }, [selectedId, reports]);

  return (
    <div className={`relative overflow-hidden bg-[var(--bg-wash-1)] ${className}`}>
      <div ref={containerRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
