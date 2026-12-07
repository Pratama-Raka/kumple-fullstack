import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateEventDto } from './dto/create-event.dto.js';
import { UpdateEventDto } from './dto/update-event.dto.js';
import { Event } from './entities/event.entity.js';

@Injectable()
export class EventsService {
  private nextId = 1;
  private readonly events: Event[] = [
    {
      id: 'strategy-night',
      title: 'Malam Strategi: Catan & Ticket to Ride',
      description:
        'Yuk kumpul santai main dua game strategi klasik. Cocok buat yang udah pernah main maupun yang baru mau coba, bakal ada yang bantu jelasin aturan main di awal.',
      venue: 'kopi-session',
      venueName: 'Kopi Session, Dago',
      date: '2026-10-24',
      time: '19:00',
      capacity: 8,
      filled: 4,
      games: ['Catan', 'Ticket to Ride'],
      participants: ['Rangga P. (Host)', 'Sinta W.', 'Fajar A.', 'Dewi K.'],
    },
    {
      id: 'party-game-intro',
      title: 'Party Game Santai untuk Pemula',
      description:
        'Sesi ringan untuk kenalan dengan game party. Datang sendiri juga boleh, aturan akan dijelaskan sebelum mulai.',
      venue: 'board-brew',
      venueName: 'Board & Brew, Buah Batu',
      date: '2026-10-31',
      time: '18:30',
      capacity: 10,
      filled: 4,
      games: ['Codenames', 'Sushi Go!'],
      participants: ['Nadia R. (Host)', 'Arif S.', 'Mira T.', 'Bimo K.'],
    },
    {
      id: 'codenames-marathon',
      title: 'Marathon Codenames',
      description:
        'Main beberapa ronde Codenames bersama komunitas. Acara ini sudah penuh.',
      venue: 'kopi-session',
      venueName: 'Kopi Session, Dago',
      date: '2026-11-07',
      time: '16:00',
      capacity: 12,
      filled: 12,
      games: ['Codenames'],
      participants: ['Komunitas Kumple'],
    },
  ];

  create(createEventDto: CreateEventDto) {
    const event = Object.assign(new Event(), createEventDto, {
      id: `event-${this.nextId++}`,
      venueName: this.getVenueName(createEventDto.venue),
      filled: 1,
      participants: ['Kamu (Host)'],
    });
    this.events.push(event);
    return event;
  }

  findAll() {
    return this.events;
  }

  findOne(id: string) {
    const event = this.events.find((item) => item.id === id);
    if (!event) {
      throw new NotFoundException(`Event "${id}" tidak ditemukan`);
    }
    return event;
  }

  update(id: string, updateEventDto: UpdateEventDto) {
    const event = this.findOne(id);
    const updatedCapacity = updateEventDto.capacity ?? event.capacity;
    if (updatedCapacity < event.filled) {
      throw new ConflictException(
        'Kapasitas tidak boleh lebih kecil dari jumlah peserta terdaftar',
      );
    }

    Object.assign(event, updateEventDto);
    if (updateEventDto.venue) {
      event.venueName = this.getVenueName(updateEventDto.venue);
    }
    return event;
  }

  remove(id: string) {
    const event = this.findOne(id);
    this.events.splice(this.events.indexOf(event), 1);
    return event;
  }

  join(id: string) {
    const event = this.findOne(id);
    if (event.participants.includes('Kamu')) {
      return event;
    }
    if (event.filled >= event.capacity) {
      throw new ConflictException('Event sudah penuh');
    }

    event.filled += 1;
    event.participants.push('Kamu');
    return event;
  }

  private getVenueName(venue: string) {
    return venue === 'kopi-session'
      ? 'Kopi Session, Dago'
      : 'Board & Brew, Buah Batu';
  }
}
