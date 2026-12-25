export const VENUES = ['kopi-session', 'board-brew'] as const;
export const GAMES = ['Catan', 'Ticket to Ride', 'Codenames'] as const;

export interface EventDraft {
  title: string;
  description: string;
  venue: (typeof VENUES)[number] | '';
  date: string;
  time: string;
  capacity: number | null;
  games: string[];
}

export interface EventDraftResult {
  draft: EventDraft;
  missing: (keyof EventDraft)[];
}

function parseObject(content: unknown): Record<string, unknown> {
  if (typeof content !== 'string') return {};
  const json = content
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '');
  try {
    const parsed: unknown = JSON.parse(json);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : {};
  } catch {
    return {};
  }
}

function normalizeText(value: unknown, min: number, max: number) {
  if (typeof value !== 'string') return '';
  const text = value
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max)
    .trim();
  return text.length >= min ? text : '';
}

function normalizeVenue(value: unknown): EventDraft['venue'] {
  if (typeof value !== 'string') return '';
  const venue = value.trim().toLowerCase();
  return VENUES.find((item) => item === venue) ?? '';
}

function normalizeDate(value: unknown, today: string) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return '';
  }
  const parsed = new Date(`${value}T00:00:00Z`);
  const exists =
    !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === value;
  return exists && value >= today ? value : '';
}

function normalizeTime(value: unknown) {
  return typeof value === 'string' && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value)
    ? value
    : '';
}

function normalizeCapacity(value: unknown) {
  const capacity =
    typeof value === 'string' && /^\d+$/.test(value.trim())
      ? Number(value)
      : value;
  return typeof capacity === 'number' &&
    Number.isInteger(capacity) &&
    capacity >= 2 &&
    capacity <= 30
    ? capacity
    : null;
}

function normalizeGames(value: unknown) {
  if (!Array.isArray(value)) return [];
  const names = value
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim().toLowerCase());
  return GAMES.filter((game) => names.includes(game.toLowerCase()));
}

export function normalizeEventDraft(
  content: unknown,
  today: string,
): EventDraftResult {
  const raw = parseObject(content);
  const draft: EventDraft = {
    title: normalizeText(raw.title, 3, 80),
    description: normalizeText(raw.description, 10, 500),
    venue: normalizeVenue(raw.venue),
    date: normalizeDate(raw.date, today),
    time: normalizeTime(raw.time),
    capacity: normalizeCapacity(raw.capacity),
    games: normalizeGames(raw.games),
  };
  const missing = (Object.keys(draft) as (keyof EventDraft)[]).filter((key) => {
    const value = draft[key];
    return value === null || value.toString() === '';
  });
  return { draft, missing };
}
