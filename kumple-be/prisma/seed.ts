import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '../src/generated/prisma/client.js';

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

const users = [
  {
    key: 'admin',
    name: 'Admin Kumple',
    email: 'admin@kumple.test',
    role: 'ADMIN' as const,
  },
  {
    key: 'rangga',
    name: 'Rangga P.',
    email: 'rangga@kumple.test',
    role: 'USER' as const,
  },
  {
    key: 'nadia',
    name: 'Nadia R.',
    email: 'nadia@kumple.test',
    role: 'USER' as const,
  },
  {
    key: 'sinta',
    name: 'Sinta W.',
    email: 'sinta@kumple.test',
    role: 'USER' as const,
  },
  {
    key: 'fajar',
    name: 'Fajar A.',
    email: 'fajar@kumple.test',
    role: 'USER' as const,
  },
  {
    key: 'dewi',
    name: 'Dewi K.',
    email: 'dewi@kumple.test',
    role: 'USER' as const,
  },
  {
    key: 'arif',
    name: 'Arif S.',
    email: 'arif@kumple.test',
    role: 'USER' as const,
  },
  {
    key: 'mira',
    name: 'Mira T.',
    email: 'mira@kumple.test',
    role: 'USER' as const,
  },
  {
    key: 'bimo',
    name: 'Bimo K.',
    email: 'bimo@kumple.test',
    role: 'USER' as const,
  },
];

const events = [
  {
    title: 'Malam Strategi: Catan & Ticket to Ride',
    description:
      'Yuk kumpul santai main dua game strategi klasik. Cocok buat yang udah pernah main maupun yang baru mau coba, bakal ada yang bantu jelasin aturan main di awal.',
    venue: 'kopi-session',
    date: '2027-01-09',
    time: '19:00',
    capacity: 8,
    games: ['Catan', 'Ticket to Ride'],
    host: 'rangga',
    participants: ['sinta', 'fajar', 'dewi'],
  },
  {
    title: 'Party Game Santai untuk Pemula',
    description:
      'Sesi ringan untuk kenalan dengan game party. Datang sendiri juga boleh, aturan akan dijelaskan sebelum mulai.',
    venue: 'board-brew',
    date: '2027-01-16',
    time: '18:30',
    capacity: 10,
    games: ['Codenames', 'Sushi Go!'],
    host: 'nadia',
    participants: ['arif', 'mira', 'bimo'],
  },
  {
    title: 'Marathon Codenames',
    description:
      'Main beberapa ronde Codenames bersama komunitas. Acara ini sudah penuh.',
    venue: 'kopi-session',
    date: '2027-01-23',
    time: '16:00',
    capacity: 3,
    games: ['Codenames'],
    host: 'rangga',
    participants: ['sinta', 'fajar'],
  },
];

async function main() {
  const ids = new Map<string, string>();
  for (const user of users) {
    const password = user.role === 'ADMIN' ? 'Admin12345' : 'Password123';
    const saved = await prisma.user.upsert({
      where: { email: user.email },
      update: {},
      create: {
        name: user.name,
        email: user.email,
        role: user.role,
        passwordHash: await bcrypt.hash(password, 10),
      },
    });
    ids.set(user.key, saved.id);
  }

  for (const { host, participants, ...event } of events) {
    const existing = await prisma.event.findFirst({
      where: {
        title: event.title,
        date: event.date,
        venue: event.venue,
      },
    });

    const savedEvent =
      existing ??
      (await prisma.event.create({
        data: {
          ...event,
          hostId: ids.get(host)!,
        },
      }));

    await prisma.eventParticipant.createMany({
      data: [host, ...participants].map((key) => ({
        eventId: savedEvent.id,
        userId: ids.get(key)!,
      })),
      skipDuplicates: true,
    });
  }

  console.log(`Seed selesai: ${users.length} user, ${events.length} event`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
