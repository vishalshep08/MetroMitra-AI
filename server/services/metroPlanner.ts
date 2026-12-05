export type MetroLine = 'Purple Line' | 'Aqua Line';

export interface MetroStation {
  id: string;
  name: string;
  lines: MetroLine[];
  isInterchange?: boolean;
}

export interface PlannedMetroLeg {
  stationId: string;
  stationName: string;
  line: MetroLine;
  isInterchange: boolean;
}

export interface MetroJourneyPlan {
  fromStation: string;
  toStation: string;
  stopsCount: number;
  stations: PlannedMetroLeg[];
  interchanges: Array<{
    stationName: string;
    fromLine: MetroLine;
    toLine: MetroLine;
  }>;
  sourceUrl: string;
  verifiedDate: string;
  unknownAccessibility: string[];
}

export const PUNE_METRO_SOURCE = {
  sourceUrl: 'https://www.punemetrorail.org/',
  verifiedDate: '2026-12-05',
} as const;

const PURPLE_STATIONS: Array<{ id: string; name: string }> = [
  { id: 'pcmc-bhavan', name: 'PCMC Bhavan' },
  { id: 'sant-tukaram-nagar', name: 'Sant Tukaram Nagar' },
  { id: 'nashik-phata', name: 'Nashik Phata (Bhosari)' },
  { id: 'kasarwadi', name: 'Kasarwadi' },
  { id: 'phugewadi', name: 'Phugewadi' },
  { id: 'dapodi', name: 'Dapodi' },
  { id: 'bopodi', name: 'Bopodi' },
  { id: 'khadki', name: 'Khadki' },
  { id: 'range-hills', name: 'Range Hills' },
  { id: 'shivaji-nagar', name: 'Shivaji Nagar' },
  { id: 'district-court', name: 'District Court (Civil Court)' },
  { id: 'kasba-peth', name: 'Kasba Peth' },
  { id: 'mandai', name: 'Mandai' },
  { id: 'swargate', name: 'Swargate' },
];

const AQUA_STATIONS: Array<{ id: string; name: string }> = [
  { id: 'vanaz', name: 'Vanaz' },
  { id: 'anand-nagar', name: 'Anand Nagar' },
  { id: 'ideal-colony', name: 'Ideal Colony' },
  { id: 'nal-stop', name: 'Nal Stop' },
  { id: 'garware-college', name: 'Garware College' },
  { id: 'deccan-gymkhana', name: 'Deccan Gymkhana' },
  { id: 'chhatrapati-sambhaji-udyan', name: 'Chhatrapati Sambhaji Udyan' },
  { id: 'pmc', name: 'PMC (Pune Municipal Corporation)' },
  { id: 'district-court', name: 'District Court (Civil Court)' },
  { id: 'mangalwar-peth', name: 'Mangalwar Peth' },
  { id: 'pune-railway-station', name: 'Pune Railway Station' },
  { id: 'ruby-hall-clinic', name: 'Ruby Hall Clinic' },
  { id: 'bund-garden', name: 'Bund Garden' },
  { id: 'yerwada', name: 'Yerwada' },
  { id: 'kalyani-nagar', name: 'Kalyani Nagar' },
  { id: 'ramwadi', name: 'Ramwadi' },
];

const stationMap = new Map<string, MetroStation>();
const adjacency = new Map<string, Array<{ to: string; line: MetroLine }>>();

function registerLine(list: Array<{ id: string; name: string }>, line: MetroLine) {
  for (let i = 0; i < list.length; i += 1) {
    const curr = list[i];
    const existing = stationMap.get(curr.id);
    if (existing) {
      if (!existing.lines.includes(line)) {
        existing.lines.push(line);
        existing.isInterchange = true;
      }
    } else {
      stationMap.set(curr.id, {
        id: curr.id,
        name: curr.name,
        lines: [line],
        isInterchange: curr.id === 'district-court',
      });
    }

    if (!adjacency.has(curr.id)) adjacency.set(curr.id, []);
    if (i > 0) {
      const prev = list[i - 1];
      adjacency.get(curr.id)!.push({ to: prev.id, line });
    }
    if (i < list.length - 1) {
      const next = list[i + 1];
      adjacency.get(curr.id)!.push({ to: next.id, line });
    }
  }
}

registerLine(PURPLE_STATIONS, 'Purple Line');
registerLine(AQUA_STATIONS, 'Aqua Line');

export const PUNE_METRO_STATIONS: MetroStation[] = Array.from(stationMap.values()).sort((a, b) =>
  a.name.localeCompare(b.name),
);

export function findStationByNameOrId(query: string): MetroStation | null {
  const norm = query.trim().toLowerCase();
  if (!norm) return null;
  const exact = stationMap.get(norm);
  if (exact) return exact;

  for (const station of stationMap.values()) {
    if (station.name.toLowerCase() === norm) return station;
  }
  for (const station of stationMap.values()) {
    if (
      station.name.toLowerCase().includes(norm) ||
      norm.includes(station.name.toLowerCase().split(' (')[0])
    ) {
      return station;
    }
  }
  if (norm.includes('civil court')) {
    return stationMap.get('district-court') || null;
  }
  return null;
}

export function planMetroJourney(fromInput: string, toInput: string): MetroJourneyPlan {
  const from = findStationByNameOrId(fromInput);
  const to = findStationByNameOrId(toInput);

  if (!from || !to) {
    throw new Error('Selected station was not found in the verified Pune Metro station list.');
  }
  if (from.id === to.id) {
    return {
      fromStation: from.name,
      toStation: to.name,
      stopsCount: 0,
      stations: [
        {
          stationId: from.id,
          stationName: from.name,
          line: from.lines[0],
          isInterchange: Boolean(from.isInterchange),
        },
      ],
      interchanges: [],
      sourceUrl: PUNE_METRO_SOURCE.sourceUrl,
      verifiedDate: PUNE_METRO_SOURCE.verifiedDate,
      unknownAccessibility: [
        'Live lift and escalator operational status at each station is not available.',
        'Real-time train schedules, fares, and platform crowd levels are not included.',
      ],
    };
  }

  // BFS shortest path minimizing stop count
  const queue: Array<{
    id: string;
    path: Array<{ id: string; lineUsed?: MetroLine }>;
  }> = [{ id: from.id, path: [{ id: from.id }] }];
  const visited = new Set<string>([from.id]);

  while (queue.length > 0) {
    const current = queue.shift()!;
    if (current.id === to.id) {
      const legs: PlannedMetroLeg[] = [];
      const interchanges: MetroJourneyPlan['interchanges'] = [];

      for (let i = 0; i < current.path.length; i += 1) {
        const node = current.path[i];
        const station = stationMap.get(node.id)!;
        const line: MetroLine =
          node.lineUsed || current.path[i + 1]?.lineUsed || station.lines[0];

        legs.push({
          stationId: station.id,
          stationName: station.name,
          line,
          isInterchange: Boolean(station.isInterchange),
        });

        if (i > 0 && i < current.path.length - 1) {
          const prevLine = current.path[i].lineUsed;
          const nextLine = current.path[i + 1].lineUsed;
          if (prevLine && nextLine && prevLine !== nextLine) {
            interchanges.push({
              stationName: station.name,
              fromLine: prevLine,
              toLine: nextLine,
            });
          }
        }
      }

      return {
        fromStation: from.name,
        toStation: to.name,
        stopsCount: Math.max(0, legs.length - 1),
        stations: legs,
        interchanges,
        sourceUrl: PUNE_METRO_SOURCE.sourceUrl,
        verifiedDate: PUNE_METRO_SOURCE.verifiedDate,
        unknownAccessibility: [
          'Live lift, ramp, and escalator operational status is unconfirmed—verify with station staff.',
          'Live train timings, fares, and crowd levels are not part of this offline station graph.',
        ],
      };
    }

    for (const edge of adjacency.get(current.id) || []) {
      if (!visited.has(edge.to)) {
        visited.add(edge.to);
        queue.push({
          id: edge.to,
          path: [...current.path, { id: edge.to, lineUsed: edge.line }],
        });
      }
    }
  }

  throw new Error('No deterministic metro path found between the selected stations.');
}
