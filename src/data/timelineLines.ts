import { ISTANBUL_LINES_DATA, LineMilestone, LineMilestoneKind } from './linesData';
import { MAYOR_LINE_EVENTS, MayorLineEvent } from './mayorLineEvents';
import { formatMayorDay } from './mayorsData';
import { getOfficialMetroColor } from './metroColors';

// Zaman çizgisindeki "Hat Seç": hattın kronolojisi (linesData) ile başkan kartlarındaki olayların
// (mayorLineEvents) birleşimi. Aynı ay ve türdeki olay iki kez yazılmaz; kronolojideki kayıt esas alınır.

export type TimelineEventKind = LineMilestoneKind | 'restart';

export interface TimelineLineEvent {
  kind: TimelineEventKind;
  m: Omit<LineMilestone, 'kind'>;
}

export interface TimelineLine {
  code: string;
  color: string;
  status: 'active' | 'construction';
  events: TimelineLineEvent[];
}

const KIND: Record<MayorLineEvent['kind'], TimelineEventKind> = {
  construction: 'construction-start',
  restart: 'restart',
  opening: 'opening',
};

/** Olayın "Hat Seç" listesindeki kodu: M1'in ortak kesimleri M1A'da gösterilir */
export const timelineCodeOf = (event: MayorLineEvent): string => (event.code === 'M1' ? 'M1A' : event.code);

export const timelineKindOf = (event: MayorLineEvent): TimelineEventKind => KIND[event.kind];

function toTimelineEvent(e: MayorLineEvent): TimelineLineEvent {
  return {
    kind: KIND[e.kind],
    m: {
      date: e.dateText ?? formatMayorDay(e.date),
      year: e.date.year,
      month: e.date.month,
      title: e.section,
      description: e.note ?? (e.builder === 'UAB' ? 'Ulaştırma ve Altyapı Bakanlığı yapımı.' : ''),
      lengthKm: e.km === null ? undefined : Math.round(e.km * 10) / 10,
    },
  };
}

const sameMoment = (a: TimelineLineEvent, b: TimelineLineEvent) =>
  a.kind === b.kind && a.m.year === b.m.year && a.m.month === b.m.month;

function buildLine(code: string, color: string, status: TimelineLine['status'], milestones: LineMilestone[]): TimelineLine {
  const own: TimelineLineEvent[] = milestones.map((m) => ({ kind: m.kind ?? 'opening', m }));
  const extra = MAYOR_LINE_EVENTS.filter((e) => timelineCodeOf(e) === code)
    .map(toTimelineEvent)
    .filter((e) => !own.some((o) => sameMoment(o, e)));
  return {
    code,
    color,
    status,
    events: [...own, ...extra].sort((a, b) => a.m.year * 12 + a.m.month - (b.m.year * 12 + b.m.month)),
  };
}

const byCode = (a: TimelineLine, b: TimelineLine) => a.code.localeCompare(b.code, 'tr', { numeric: true });

const activeLines = Object.values(ISTANBUL_LINES_DATA)
  .filter((l) => l.status === 'active')
  .map((l) => buildLine(l.code, l.color, 'active', l.milestones))
  .sort(byCode);

// Henüz açılmamış hatlar: yalnızca gerçekleşmiş olaylar (hedef açılış tarihleri çizgiye konmaz)
const constructionLines = [...new Set(MAYOR_LINE_EVENTS.map(timelineCodeOf))]
  .filter((code) => !activeLines.some((l) => l.code === code))
  .map((code) => buildLine(code, getOfficialMetroColor(code) ?? '#a3a3a3', 'construction', []))
  .sort(byCode);

export const TIMELINE_LINES: TimelineLine[] = [...activeLines, ...constructionLines];
