import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.js';

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

const events = [
  {
    id: 'strategy-night',
    title: 'Malam Strategi: Catan & Ticket to Ride',
    description:
      'Yuk kumpul santai main dua game strategi klasik. Cocok buat yang udah pernah main maupun yang baru mau coba, bakal ada yang bantu jelasin aturan main di awal.',
    venue: 'kopi-session',
    date: '2027-01-09',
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
    date: '2027-01-16',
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
    date: '2027-01-23',
    time: '16:00',
    capacity: 12,
    filled: 12,
    games: ['Codenames'],
    participants: ['Komunitas Kumple'],
  },
];

async function main() {
  for (const event of events) {
    // update kosong: menjalankan seed ulang tidak menimpa data yang sudah diubah
    await prisma.event.upsert({
      where: { id: event.id },
      update: {},
      create: event,
    });
  }
  console.log(`Seed selesai: ${events.length} event`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
