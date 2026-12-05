import { findDuplicateCandidates } from '../lib/duplicates';
import { calculatePriority } from '../lib/priority';
import type { IssueCategory, Report, Status, StatusEvent } from '../lib/types';
import { mockAiSuggestion } from './aiMock';

function makeSamplePhotoSvg(kind: IssueCategory, label: string): string {
  const palette: Record<IssueCategory, { bg: string; accent: string; water: string }> = {
    clogged_drain: { bg: '#D6E6F2', accent: '#476579', water: '#2A77AB' },
    standing_water: { bg: '#CBE2F3', accent: '#3E86B3', water: '#226A9B' },
    waste_near_drain: { bg: '#DFECE9', accent: '#C9923A', water: '#3F8F7B' },
    other: { bg: '#E3EAF2', accent: '#4E73BE', water: '#6B8798' },
    clear: { bg: '#E5F2EE', accent: '#3F8F7B', water: '#9CCBEA' },
  };
  const p = palette[kind];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="520" viewBox="0 0 800 520">
    <rect width="800" height="520" fill="${p.bg}"/>
    <path d="M0 320 Q200 280 400 320 T800 310 L800 520 L0 520 Z" fill="${p.water}" opacity="0.28"/>
    <path d="M0 370 Q240 340 480 375 T800 365 L800 520 L0 520 Z" fill="${p.water}" opacity="0.45"/>
    <rect x="260" y="210" width="280" height="120" rx="16" fill="${p.accent}" opacity="0.25" stroke="${p.accent}" stroke-width="3"/>
    <line x1="300" y1="225" x2="300" y2="315" stroke="${p.accent}" stroke-width="6" stroke-linecap="round"/>
    <line x1="350" y1="225" x2="350" y2="315" stroke="${p.accent}" stroke-width="6" stroke-linecap="round"/>
    <line x1="400" y1="225" x2="400" y2="315" stroke="${p.accent}" stroke-width="6" stroke-linecap="round"/>
    <line x1="450" y1="225" x2="450" y2="315" stroke="${p.accent}" stroke-width="6" stroke-linecap="round"/>
    <line x1="500" y1="225" x2="500" y2="315" stroke="${p.accent}" stroke-width="6" stroke-linecap="round"/>
    <rect x="24" y="24" width="160" height="32" rx="16" fill="#12334A" opacity="0.72"/>
    <text x="104" y="45" text-anchor="middle" font-family="sans-serif" font-size="13" fill="#F8FBFE">Sample · ${label}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

interface SeedSpec {
  id: string;
  hoursAgo: number;
  citizenId: string;
  areaName: string;
  lat: number;
  lng: number;
  category: IssueCategory;
  status: Status;
  language: 'en' | 'bn';
  description: string;
  exposureVerified?: boolean;
  exposureLabel?: string;
  lowConfidenceAi?: boolean;
  hasPhoto?: boolean;
  resolutionNote?: string;
}

const SPECS: SeedSpec[] = [
  // High-priority report near a school
  {
    id: 'ag-1001',
    hoursAgo: 3,
    citizenId: 'cit-demo',
    areaName: 'Dhanmondi Road 27',
    lat: 23.7512,
    lng: 90.3724,
    category: 'standing_water',
    status: 'verified',
    language: 'en',
    description: 'Knee-deep standing water blocking the main road right outside the school gate after morning rain.',
    exposureVerified: true,
    exposureLabel: 'School gate & main road',
  },
  // Clear duplicate pair with ag-1001 (~38 m away, 1.5 h later)
  {
    id: 'ag-1002',
    hoursAgo: 1.5,
    citizenId: 'cit-204',
    areaName: 'Dhanmondi Road 27',
    lat: 23.7515,
    lng: 90.3726,
    category: 'clogged_drain',
    status: 'submitted',
    language: 'bn',
    description: 'ধানমন্ডি ২৭ স্কুলের সামনে ড্রেন বন্ধ হয়ে রাস্তায় হাঁটু সমান পানি জমে আছে।',
    exposureVerified: true,
    exposureLabel: 'School gate & main road',
  },
  // Resolved report with note
  {
    id: 'ag-1003',
    hoursAgo: 48,
    citizenId: 'cit-demo',
    areaName: 'Mirpur 10',
    lat: 23.8069,
    lng: 90.3687,
    category: 'clogged_drain',
    status: 'resolved',
    language: 'en',
    description: 'Storm drain grate packed with silt and plastic bottles near Mirpur 10 intersection.',
    resolutionNote: 'Cleared silt and plastic bags from culvert; water flowing normally.',
  },
  // Low-confidence AI case
  {
    id: 'ag-1004',
    hoursAgo: 6,
    citizenId: 'cit-309',
    areaName: 'Tejgaon Industrial',
    lat: 23.7598,
    lng: 90.3926,
    category: 'other',
    status: 'under_review',
    language: 'en',
    description: 'Water seeping near curb.',
    lowConfidenceAi: true,
  },
  {
    id: 'ag-1005',
    hoursAgo: 8,
    citizenId: 'cit-demo',
    areaName: 'Mohammadpur Tajmahal Rd',
    lat: 23.7662,
    lng: 90.3589,
    category: 'waste_near_drain',
    status: 'assigned',
    language: 'bn',
    description: 'তাজমহল রোডের মোড়ে ড্রেনের মুখে বাজারের আবর্জনা জমে পানি আটকে যাচ্ছে।',
  },
  {
    id: 'ag-1006',
    hoursAgo: 10,
    citizenId: 'cit-112',
    areaName: 'Jatrabari',
    lat: 23.7104,
    lng: 90.4354,
    category: 'standing_water',
    status: 'in_progress',
    language: 'en',
    description: 'Persistent standing water along bus bay slowing morning commute.',
    exposureVerified: true,
    exposureLabel: 'Major transit corridor',
  },
  {
    id: 'ag-1007',
    hoursAgo: 12,
    citizenId: 'cit-118',
    areaName: 'Motijheel',
    lat: 23.7330,
    lng: 90.4172,
    category: 'clogged_drain',
    status: 'under_review',
    language: 'en',
    description: 'Sidewalk drain cover sunken and blocked with leaves near office lane.',
  },
  {
    id: 'ag-1008',
    hoursAgo: 14,
    citizenId: 'cit-122',
    areaName: 'Mirpur 11',
    lat: 23.8185,
    lng: 90.3652,
    category: 'waste_near_drain',
    status: 'submitted',
    language: 'bn',
    description: 'মিরপুর ১১ বাসস্ট্যান্ডের পাশে খোলা ড্রেনে পলিথিন জমে আছে।',
  },
  {
    id: 'ag-1009',
    hoursAgo: 18,
    citizenId: 'cit-129',
    areaName: 'Dhanmondi 15',
    lat: 23.7438,
    lng: 90.3712,
    category: 'standing_water',
    status: 'verified',
    language: 'en',
    description: 'Water pooling across clinic driveway after light shower.',
    exposureVerified: true,
    exposureLabel: 'Neighborhood clinic access',
  },
  {
    id: 'ag-1010',
    hoursAgo: 20,
    citizenId: 'cit-135',
    areaName: 'Tejgaon',
    lat: 23.7634,
    lng: 90.3894,
    category: 'clogged_drain',
    status: 'submitted',
    language: 'en',
    description: 'Drain inlet blocked by construction sand near Farmgate.',
    hasPhoto: false,
  },
  {
    id: 'ag-1011',
    hoursAgo: 24,
    citizenId: 'cit-141',
    areaName: 'Mohammadpur Bosila',
    lat: 23.7575,
    lng: 90.3498,
    category: 'standing_water',
    status: 'assigned',
    language: 'bn',
    description: 'বসিলা রোডে রাস্তার পাশে পানি জমে হাঁটাচলা কঠিন হয়ে পড়েছে।',
  },
  {
    id: 'ag-1012',
    hoursAgo: 28,
    citizenId: 'cit-148',
    areaName: 'Jatrabari Kajla',
    lat: 23.7068,
    lng: 90.4410,
    category: 'clogged_drain',
    status: 'in_progress',
    language: 'en',
    description: 'Culvert overflow onto service lane during afternoon rain.',
  },
  {
    id: 'ag-1013',
    hoursAgo: 31,
    citizenId: 'cit-154',
    areaName: 'Motijheel Arambagh',
    lat: 23.7302,
    lng: 90.4224,
    category: 'waste_near_drain',
    status: 'submitted',
    language: 'en',
    description: 'Paper and food waste piling up beside storm drain grate.',
  },
  {
    id: 'ag-1014',
    hoursAgo: 35,
    citizenId: 'cit-160',
    areaName: 'Mirpur 2',
    lat: 23.8042,
    lng: 90.3612,
    category: 'clogged_drain',
    status: 'verified',
    language: 'bn',
    description: 'মিরপুর ২ স্টেডিয়াম সংলগ্ন রাস্তায় ড্রেন উপচে পানি বের হচ্ছে।',
    exposureVerified: true,
    exposureLabel: 'Stadium main road',
  },
  {
    id: 'ag-1015',
    hoursAgo: 40,
    citizenId: 'cit-165',
    areaName: 'Dhanmondi 8',
    lat: 23.7488,
    lng: 90.3792,
    category: 'clear',
    status: 'rejected',
    language: 'en',
    description: 'Checked after rain; water drained within 20 minutes.',
    resolutionNote: 'Inspected on site; drain is clear and flowing.',
  },
  {
    id: 'ag-1016',
    hoursAgo: 44,
    citizenId: 'cit-170',
    areaName: 'Tejgaon Kunipara',
    lat: 23.7672,
    lng: 90.3982,
    category: 'standing_water',
    status: 'under_review',
    language: 'en',
    description: 'Low-lying lane holding ankle-deep water near workshop.',
  },
  {
    id: 'ag-1017',
    hoursAgo: 50,
    citizenId: 'cit-175',
    areaName: 'Mohammadpur Nurjahan Rd',
    lat: 23.7641,
    lng: 90.3635,
    category: 'clogged_drain',
    status: 'resolved',
    language: 'bn',
    description: 'নূরজাহান রোডে ম্যানহোলের ঢাকনার পাশে পানি জমে ছিল।',
    resolutionNote: 'জমে থাকা পলি পরিষ্কার করা হয়েছে।',
  },
  {
    id: 'ag-1018',
    hoursAgo: 56,
    citizenId: 'cit-181',
    areaName: 'Jatrabari Dholaipar',
    lat: 23.7021,
    lng: 90.4312,
    category: 'waste_near_drain',
    status: 'submitted',
    language: 'en',
    description: 'Plastic sacks left next to roadside drain opening.',
  },
  {
    id: 'ag-1019',
    hoursAgo: 62,
    citizenId: 'cit-188',
    areaName: 'Motijheel Dilkusha',
    lat: 23.7279,
    lng: 90.4198,
    category: 'clogged_drain',
    status: 'assigned',
    language: 'en',
    description: 'Slow drainage at corner crossing; water stays 3 hours after rain.',
  },
  {
    id: 'ag-1020',
    hoursAgo: 68,
    citizenId: 'cit-194',
    areaName: 'Mirpur 12',
    lat: 23.8286,
    lng: 90.3641,
    category: 'standing_water',
    status: 'submitted',
    language: 'bn',
    description: 'মিরপুর ১২ ডিওএইচএস গেটের বাইরে রাস্তায় পানি জমেছে।',
  },
  {
    id: 'ag-1021',
    hoursAgo: 76,
    citizenId: 'cit-199',
    areaName: 'Dhanmondi 32',
    lat: 23.7528,
    lng: 90.3765,
    category: 'waste_near_drain',
    status: 'verified',
    language: 'en',
    description: 'Fallen branches and litter blocking street inlet.',
  },
  {
    id: 'ag-1022',
    hoursAgo: 84,
    citizenId: 'cit-205',
    areaName: 'Tejgaon Karwan Bazar',
    lat: 23.7519,
    lng: 90.3931,
    category: 'clogged_drain',
    status: 'in_progress',
    language: 'bn',
    description: 'কারওয়ান বাজার কাঁচাবাজারের পাশে ড্রেন বন্ধ হয়ে দুর্গন্ধ ও পানি জমেছে।',
    exposureVerified: true,
    exposureLabel: 'Market & main intersection',
  },
  {
    id: 'ag-1023',
    hoursAgo: 92,
    citizenId: 'cit-211',
    areaName: 'Mohammadpur Lalmatia',
    lat: 23.7568,
    lng: 90.3688,
    category: 'other',
    status: 'submitted',
    language: 'en',
    description: 'Broken concrete slab partially covering drain channel.',
  },
  {
    id: 'ag-1024',
    hoursAgo: 100,
    citizenId: 'cit-218',
    areaName: 'Jatrabari Shanir Akhra',
    lat: 23.7049,
    lng: 90.4489,
    category: 'standing_water',
    status: 'under_review',
    language: 'en',
    description: 'Waterlogging along service road near footbridge.',
  },
  {
    id: 'ag-1025',
    hoursAgo: 112,
    citizenId: 'cit-224',
    areaName: 'Motijheel Fakirapool',
    lat: 23.7358,
    lng: 90.4152,
    category: 'clogged_drain',
    status: 'resolved',
    language: 'en',
    description: 'Blocked drain grate flooding footpath in front of print shops.',
    resolutionNote: 'Grate lifted, debris removed, and channel flushed.',
  },
  {
    id: 'ag-1026',
    hoursAgo: 120,
    citizenId: 'cit-230',
    areaName: 'Mirpur 6',
    lat: 23.8124,
    lng: 90.3665,
    category: 'waste_near_drain',
    status: 'submitted',
    language: 'bn',
    description: 'মিরপুর ৬ বাজারের পাশে ড্রেনের ওপর ময়লা ফেলা হয়েছে।',
  },
];

export function buildSeedData(): { reports: Report[]; events: StatusEvent[] } {
  const now = Date.now();
  const baseReports: Report[] = SPECS.map((s) => {
    const createdAt = new Date(now - s.hoursAgo * 3_600_000).toISOString();
    const hasPhoto = s.hasPhoto ?? true;
    const ai = s.lowConfidenceAi
      ? {
          category: 'clogged_drain' as IssueCategory,
          confidence: 0.48,
          modelVersion: 'mock-v0.1',
          mocked: true,
        }
      : mockAiSuggestion(s.category, s.description);

    return {
      id: s.id,
      createdAt,
      citizenId: s.citizenId,
      photoUrl: hasPhoto ? makeSamplePhotoSvg(s.category, s.areaName) : '',
      description: s.description,
      language: s.language,
      location: {
        lat: s.lat,
        lng: s.lng,
        source: 'manual',
        accuracyM: 18,
      },
      citizenCategory: s.category,
      aiSuggestion: ai,
      finalCategory: s.category,
      status: s.status,
      priority: calculatePriority({
        category: s.category,
        description: s.description,
        hasPhoto,
        hasUsableLocation: true,
        locationAccuracyM: 18,
        nearbyReportCount: 0,
        exposureVerified: s.exposureVerified,
        exposureLabel: s.exposureLabel,
      }),
      duplicateCandidates: [],
      isSample: true,
      areaName: s.areaName,
    };
  });

  // Compute duplicate candidates and recurrence points across the seeded set
  const reports = baseReports.map((r) => {
    const candidates = findDuplicateCandidates(r, baseReports);
    const spec = SPECS.find((s) => s.id === r.id)!;
    const priority = calculatePriority({
      category: r.finalCategory,
      description: r.description,
      hasPhoto: Boolean(r.photoUrl),
      hasUsableLocation: true,
      locationAccuracyM: r.location.accuracyM,
      nearbyReportCount: candidates.length,
      exposureVerified: spec.exposureVerified,
      exposureLabel: spec.exposureLabel,
    });
    return {
      ...r,
      duplicateCandidates: candidates,
      priority,
    };
  });

  // Build realistic status events
  const events: StatusEvent[] = [];
  const trail: Status[] = ['submitted', 'under_review', 'verified', 'assigned', 'in_progress', 'resolved'];

  for (const r of reports) {
    const spec = SPECS.find((s) => s.id === r.id)!;
    const createdMs = new Date(r.createdAt).getTime();

    if (r.status === 'rejected') {
      events.push(
        { reportId: r.id, from: null, to: 'submitted', byRole: 'citizen', at: r.createdAt },
        {
          reportId: r.id,
          from: 'submitted',
          to: 'rejected',
          byRole: 'operator',
          note: spec.resolutionNote ?? 'No drainage blockage found during check.',
          at: new Date(createdMs + 3_600_000).toISOString(),
        },
      );
      continue;
    }

    const idx = trail.indexOf(r.status);
    const steps = idx >= 0 ? trail.slice(0, idx + 1) : ['submitted' as Status];
    steps.forEach((st, i) => {
      events.push({
        reportId: r.id,
        from: i === 0 ? null : steps[i - 1]!,
        to: st,
        byRole: i === 0 ? 'citizen' : 'operator',
        note: st === 'resolved' ? spec.resolutionNote : undefined,
        at: new Date(createdMs + i * 3_600_000 * 2).toISOString(),
      });
    });
  }

  return { reports, events };
}

