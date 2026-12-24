import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import type { AuthUser } from '../auth/decorators/current-user.decorator.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateEventDto } from './dto/create-event.dto.js';
import { UpdateEventDto } from './dto/update-event.dto.js';
import { Event } from './entities/event.entity.js';

const eventInclude = {
  host: { select: { name: true } },
  participants: {
    orderBy: { joinedAt: 'asc' },
    include: { user: { select: { name: true } } },
  },
} satisfies Prisma.EventInclude;

type EventRow = Prisma.EventGetPayload<{ include: typeof eventInclude }>;

@Injectable()
export class EventsService {
  constructor(private readonly prisma: PrismaService) {}

  // Pembuat event otomatis menjadi host dan peserta pertama
  async create(createEventDto: CreateEventDto, user: AuthUser) {
    const event = await this.prisma.event.create({
      data: {
        title: createEventDto.title,
        description: createEventDto.description,
        venue: createEventDto.venue,
        date: createEventDto.date,
        time: createEventDto.time,
        capacity: createEventDto.capacity,
        games: createEventDto.games,
        hostId: user.id,
        participants: { create: { userId: user.id } },
      },
      include: eventInclude,
    });
    return this.toEntity(event);
  }

  async findAll() {
    const events = await this.prisma.event.findMany({
      include: eventInclude,
      orderBy: [{ date: 'asc' }, { time: 'asc' }],
    });
    return events.map((event) => this.toEntity(event));
  }

  async findOne(id: string) {
    return this.toEntity(await this.findRow(id));
  }

  async update(id: string, updateEventDto: UpdateEventDto, user: AuthUser) {
    const event = await this.findRow(id);
    this.assertCanManage(event, user);

    const updatedCapacity = updateEventDto.capacity ?? event.capacity;
    if (updatedCapacity < event.participants.length) {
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
      include: eventInclude,
    });
    return this.toEntity(updated);
  }

  async remove(id: string, user: AuthUser) {
    const event = await this.findRow(id);
    this.assertCanManage(event, user);
    await this.prisma.event.delete({ where: { id } });
    return this.toEntity(event);
  }

  // Satu user hanya bisa bergabung sekali
  async join(id: string, user: AuthUser) {
    try {
      return await this.prisma.$transaction(
        async (tx) => {
          const event = await tx.event.findUnique({
            where: { id },
            include: { _count: { select: { participants: true } } },
          });
          if (!event) {
            throw new NotFoundException(`Event "${id}" tidak ditemukan`);
          }

          const alreadyJoined = await tx.eventParticipant.findUnique({
            where: { eventId_userId: { eventId: id, userId: user.id } },
          });
          if (alreadyJoined) {
            throw new ConflictException('Kamu sudah terdaftar di event ini');
          }
          if (event._count.participants >= event.capacity) {
            throw new ConflictException('Event sudah penuh');
          }

          await tx.eventParticipant.create({
            data: { eventId: id, userId: user.id },
          });
          const updated = await tx.event.findUniqueOrThrow({
            where: { id },
            include: eventInclude,
          });
          return this.toEntity(updated);
        },
        { isolationLevel: 'Serializable' },
      );
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new ConflictException('Kamu sudah terdaftar di event ini');
        }
        if (error.code === 'P2034') {
          throw new ConflictException('Permintaan bentrok, silakan coba lagi');
        }
      }
      throw error;
    }
  }

  async getStats() {
    const [totalEvents, totals, totalParticipants, perVenue] =
      await Promise.all([
        this.prisma.event.count(),
        this.prisma.event.aggregate({ _sum: { capacity: true } }),
        this.prisma.eventParticipant.count(),
        this.prisma.event.groupBy({
          by: ['venue'],
          _count: { _all: true },
        }),
      ]);

    return {
      totalEvents,
      totalCapacity: totals._sum.capacity ?? 0,
      totalParticipants,
      eventsPerVenue: perVenue.map((item) => ({
        venue: item.venue,
        venueName: this.getVenueName(item.venue),
        count: item._count._all,
      })),
    };
  }

  private async findRow(id: string) {
    const event = await this.prisma.event.findUnique({
      where: { id },
      include: eventInclude,
    });
    if (!event) {
      throw new NotFoundException(`Event "${id}" tidak ditemukan`);
    }
    return event;
  }

  // hanya host event atau ADMIN yang boleh mengubah/menghapus
  private assertCanManage(event: EventRow, user: AuthUser) {
    if (user.role !== 'ADMIN' && event.hostId !== user.id) {
      throw new ForbiddenException(
        'Hanya host event atau admin yang boleh melakukan ini',
      );
    }
  }

  private toEntity(row: EventRow): Event {
    return {
      id: row.id,
      title: row.title,
      description: row.description,
      venue: row.venue,
      venueName: this.getVenueName(row.venue),
      date: row.date,
      time: row.time,
      capacity: row.capacity,
      filled: row.participants.length,
      games: row.games,
      hostId: row.hostId,
      hostName: row.host?.name ?? null,
      participants: row.participants.map((item) => item.user.name),
      participantIds: row.participants.map((item) => item.userId),
    };
  }

  private getVenueName(venue: string) {
    return venue === 'kopi-session'
      ? 'Kopi Session, Dago'
      : 'Board & Brew, Buah Batu';
  }
}
