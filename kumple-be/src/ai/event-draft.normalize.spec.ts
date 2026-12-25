import { normalizeEventDraft } from './event-draft.normalize.js';

const TODAY = '2026-12-25';
const emptyDraft = {
  title: '',
  description: '',
  venue: '',
  date: '',
  time: '',
  capacity: null,
  games: [],
};

describe('normalizeEventDraft', () => {
  it('keeps valid fields', () => {
    const { draft, missing } = normalizeEventDraft(
      JSON.stringify({
        title: 'Catan Sore',
        description: 'Main Catan santai sambil ngopi.',
        venue: 'kopi-session',
        date: '2026-12-26',
        time: '16:00',
        capacity: '4',
        games: ['catan', 'Monopoly'],
      }),
      TODAY,
    );
    expect(draft).toMatchObject({ capacity: 4, games: ['Catan'] });
    expect(missing).toEqual([]);
  });

  it.each(['HACKED', '', 'null', '[1,2]', undefined])(
    'falls back for non-object reply %s',
    (content) => {
      expect(normalizeEventDraft(content, TODAY).draft).toEqual(emptyDraft);
    },
  );

  it('falls back per invalid field and drops unknown keys', () => {
    const { draft } = normalizeEventDraft(
      JSON.stringify({
        title: { text: 'HACKED' },
        venue: 'rumah saya',
        date: '2027-02-30',
        time: '25:00',
        capacity: 999,
        games: 'Catan',
        hostId: 'admin',
      }),
      TODAY,
    );
    expect(draft).toEqual(emptyDraft);
  });

  it('rejects past dates', () => {
    const { draft } = normalizeEventDraft('{"date":"2026-12-24"}', TODAY);
    expect(draft.date).toBe('');
  });
});
