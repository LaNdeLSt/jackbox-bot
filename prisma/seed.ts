import { PrismaClient, UserRole } from '@prisma/client';
import { hash } from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create test users
  const password = await hash('Passw0rd!', 12);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@demo.test' },
    update: {},
    create: {
      email: 'admin@demo.test',
      name: 'Admin User',
      passwordHash: password,
      role: 'admin',
      emailVerified: new Date(),
    },
  });

  const moderator = await prisma.user.upsert({
    where: { email: 'mod@demo.test' },
    update: {},
    create: {
      email: 'mod@demo.test',
      name: 'Moderator User',
      passwordHash: password,
      role: 'moderator',
      emailVerified: new Date(),
    },
  });

  const judge = await prisma.user.upsert({
    where: { email: 'judge@demo.test' },
    update: {},
    create: {
      email: 'judge@demo.test',
      name: 'Judge User',
      passwordHash: password,
      role: 'judge',
      emailVerified: new Date(),
    },
  });

  const organizer = await prisma.user.upsert({
    where: { email: 'org@demo.test' },
    update: {},
    create: {
      email: 'org@demo.test',
      name: 'Organizer User',
      passwordHash: password,
      role: 'organizer',
      emailVerified: new Date(),
    },
  });

  const participant = await prisma.user.upsert({
    where: { email: 'user@demo.test' },
    update: {},
    create: {
      email: 'user@demo.test',
      name: 'Participant User',
      passwordHash: password,
      role: 'participant',
      emailVerified: new Date(),
    },
  });

  console.log('✅ Created test users');

  // Create school
  const school = await prisma.school.create({
    data: {
      name: 'Музыкальная школа №1',
      city: 'Москва',
      contacts: 'info@music-school.ru',
    },
  });

  console.log('✅ Created school');

  // Create competitions
  const competition1 = await prisma.competition.create({
    data: {
      title: 'Весенний фортепианный конкурс 2025',
      description: 'Ежегодный конкурс для юных пианистов',
      rules: 'Участники должны исполнить одну пьесу по выбору длительностью не более 5 минут.',
      startsAt: new Date('2025-03-01'),
      deadlineAt: new Date('2025-04-01'),
      isPublic: true,
    },
  });

  const competition2 = await prisma.competition.create({
    data: {
      title: 'Конкурс скрипачей "Юные таланты"',
      description: 'Конкурс для скрипачей всех уровней',
      rules: 'Требуется исполнение одного классического произведения.',
      startsAt: new Date('2025-02-15'),
      deadlineAt: new Date('2025-05-15'),
      isPublic: true,
    },
  });

  console.log('✅ Created competitions');

  // Create categories
  const categories = await prisma.category.createMany({
    data: [
      {
        competitionId: competition1.id,
        name: 'Младшая группа (7-10 лет)',
        ageMin: 7,
        ageMax: 10,
        instrument: 'Фортепиано',
        level: 'beginner',
      },
      {
        competitionId: competition1.id,
        name: 'Средняя группа (11-14 лет)',
        ageMin: 11,
        ageMax: 14,
        instrument: 'Фортепиано',
        level: 'intermediate',
      },
      {
        competitionId: competition2.id,
        name: 'Младшая группа (7-12 лет)',
        ageMin: 7,
        ageMax: 12,
        instrument: 'Скрипка',
        level: 'beginner',
      },
      {
        competitionId: competition2.id,
        name: 'Старшая группа (13-17 лет)',
        ageMin: 13,
        ageMax: 17,
        instrument: 'Скрипка',
        level: 'advanced',
      },
    ],
  });

  console.log('✅ Created categories');

  // Assign judges to competitions
  await prisma.competitionJury.createMany({
    data: [
      { competitionId: competition1.id, judgeId: judge.id },
      { competitionId: competition2.id, judgeId: judge.id },
    ],
  });

  console.log('✅ Assigned judges');

  // Create demo videos
  const demoVideos = [
    {
      title: 'Соната №14 (Лунная) - Л. ван Бетховен',
      description: 'Исполнение первой части знаменитой "Лунной сонаты"',
      instrument: 'Фортепиано',
      tags: ['классика', 'бетховен', 'соната'],
    },
    {
      title: 'Концерт для скрипки - А. Вивальди',
      description: 'Концерт "Весна" из цикла "Времена года"',
      instrument: 'Скрипка',
      tags: ['барокко', 'вивальди', 'концерт'],
    },
    {
      title: 'Прелюдия до мажор - И. С. Бах',
      description: 'Прелюдия из ХТК I том',
      instrument: 'Фортепиано',
      tags: ['бах', 'прелюдия', 'барокко'],
    },
    {
      title: 'Ноктюрн №2 - Ф. Шопен',
      description: 'Знаменитый ноктюрн ми-бемоль мажор',
      instrument: 'Фортепиано',
      tags: ['шопен', 'ноктюрн', 'романтизм'],
    },
    {
      title: 'Каприс №24 - Н. Паганини',
      description: 'Виртуозный каприс для скрипки',
      instrument: 'Скрипка',
      tags: ['паганини', 'каприс', 'виртуозность'],
    },
  ];

  for (const videoData of demoVideos) {
    await prisma.video.create({
      data: {
        ...videoData,
        ownerId: participant.id,
        privacy: 'public',
        srcOriginal: '/storage/demo/placeholder.mp4',
        transcodingStatus: 'pending',
        durationSec: 180 + Math.floor(Math.random() * 120),
      },
    });
  }

  console.log('✅ Created demo videos');

  // Create view aggregates
  const videos = await prisma.video.findMany();
  for (const video of videos) {
    await prisma.viewAggregate.create({
      data: {
        videoId: video.id,
        views: Math.floor(Math.random() * 500),
        likes: Math.floor(Math.random() * 50),
      },
    });
  }

  console.log('✅ Created view aggregates');

  // Create sample submissions
  const category1 = await prisma.category.findFirst({
    where: { competitionId: competition1.id },
  });

  if (category1 && videos.length > 0) {
    await prisma.submission.create({
      data: {
        videoId: videos[0].id,
        userId: participant.id,
        competitionId: competition1.id,
        categoryId: category1.id,
        status: 'pending',
      },
    });
  }

  console.log('✅ Created sample submissions');

  // Create sample reports
  if (videos.length > 0) {
    await prisma.report.createMany({
      data: [
        {
          entity: 'video',
          entityId: videos[0].id,
          reporterId: moderator.id,
          reason: 'Содержимое не соответствует правилам конкурса',
          status: 'new',
        },
      ],
    });
  }

  console.log('✅ Created sample reports');

  console.log('');
  console.log('🎉 Seeding completed!');
  console.log('');
  console.log('Test accounts:');
  console.log('  admin@demo.test / Passw0rd!');
  console.log('  mod@demo.test / Passw0rd!');
  console.log('  judge@demo.test / Passw0rd!');
  console.log('  org@demo.test / Passw0rd!');
  console.log('  user@demo.test / Passw0rd!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
