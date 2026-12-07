import { ConflictException, NotFoundException } from '@nestjs/common';
import { EventsService } from './events.service.js';

const createEvent = {
  title: 'Boardgame Night',
  description: 'A relaxed evening of board games.',
  venue: 'kopi-session',
  date: '2026-12-01',
  time: '18:30',
  capacity: 6,
  games: ['Catan'],
};

describe('EventsService', () => {
  let service: EventsService;

  beforeEach(() => {
    service = new EventsService();
  });

  it('creates, finds, updates, and removes an event', () => {
    const created = service.create(createEvent);
    expect(created.id).toBe('event-1');
    expect(created.venueName).toBe('Kopi Session, Dago');
    expect(service.findOne(created.id)).toEqual(created);

    const updated = service.update(created.id, { title: 'Updated Game Night' });
    expect(updated.title).toBe('Updated Game Night');
    expect(service.remove(created.id)).toEqual(updated);
    expect(() => service.findOne(created.id)).toThrow(NotFoundException);
  });

  it('rejects capacity below existing attendees and joining a full event', () => {
    const created = service.create(createEvent);
    expect(() => service.update(created.id, { capacity: 0 })).toThrow(
      ConflictException,
    );
    expect(() => service.join('codenames-marathon')).toThrow(
      ConflictException,
    );
  });
});
