import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { Event as EventModel } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateEventDto } from './dto/create-event.dto.js';
import { UpdateEventDto } from './dto/update-event.dto.js';
import { Event } from './entities/event.entity.js';

@Injectable()
export class EventsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createEventDto: CreateEventDto) {
    const event = await this.prisma.event.create({
      data: {
        title: createEventDto.title,
        description: createEventDto.description,
        venue: createEventDto.venue,
        date: createEventDto.date,
        time: createEventDto.time,
        capacity: createEventDto.capacity,
        games: createEventDto.games,
        filled: 1,
        participants: ['Kamu (Host)'],
      },
    });
    return this.toEntity(event);
  }

  async findAll() {
    const events = await this.prisma.event.findMany({
      orderBy: [{ date: 'asc' }, { time: 'asc' }],
    });
    return events.map((event) => this.toEntity(event));
  }

  async findOne(id: string) {
    return this.toEntity(await this.findRow(id));
  }

  async update(id: string, updateEventDto: UpdateEventDto) {
    const event = await this.findRow(id);
    const updatedCapacity = updateEventDto.capacity ?? event.capacity;
    if (updatedCapacity < event.filled) {
      throw new ConflictException(
        'Kapasitas tidak boleh lebih kecil dari jumlah peserta terdaftar',
      );
    }

    const updated = await this.prisma.event.update({
      where: { id },
      data: {
        title: updateEventDto.title,
        description: updateEventDto.description,
        venue: updateEventDto.venue,
        date: updateEventDto.date,
        time: updateEventDto.time,
        capacity: updateEventDto.capacity,
        games: updateEventDto.games,
      },
    });
    return this.toEntity(updated);
  }

  async remove(id: string) {
    await this.findRow(id);
    const removed = await this.prisma.event.delete({ where: { id } });
    return this.toEntity(removed);
  }

  async join(id: string) {
    return this.prisma.$transaction(async (tx) => {
      const event = await tx.event.findUnique({ where: { id } });
      if (!event) {
        throw new NotFoundException(`Event "${id}" tidak ditemukan`);
      }
      if (event.participants.includes('Kamu')) {
        return this.toEntity(event);
      }
      if (event.filled >= event.capacity) {
        throw new ConflictException('Event sudah penuh');
      }

      const updated = await tx.event.update({
        where: { id },
        data: { filled: { increment: 1 }, participants: { push: 'Kamu' } },
      });
      return this.toEntity(updated);
    });
  }

  async getStats() {
    const [totalEvents, totals, perVenue] = await Promise.all([
      this.prisma.event.count(),
      this.prisma.event.aggregate({ _sum: { capacity: true, filled: true } }),
      this.prisma.event.groupBy({
        by: ['venue'],
        _count: { _all: true },
      }),
    ]);

    return {
      totalEvents,
      totalCapacity: totals._sum.capacity ?? 0,
      totalParticipants: totals._sum.filled ?? 0,
      eventsPerVenue: perVenue.map((item) => ({
        venue: item.venue,
        venueName: this.getVenueName(item.venue),
        count: item._count._all,
      })),
    };
  }

  private async findRow(id: string) {
    const event = await this.prisma.event.findUnique({ where: { id } });
    if (!event) {
      throw new NotFoundException(`Event "${id}" tidak ditemukan`);
    }
    return event;
  }

  private toEntity(row: EventModel): Event {
    return {
      id: row.id,
      title: row.title,
      description: row.description,
      venue: row.venue,
      venueName: this.getVenueName(row.venue),
      date: row.date,
      time: row.time,
      capacity: row.capacity,
      filled: row.filled,
      games: row.games,
      participants: row.participants,
    };
  }

  private getVenueName(venue: string) {
    return venue === 'kopi-session'
      ? 'Kopi Session, Dago'
      : 'Board & Brew, Buah Batu';
  }
}
