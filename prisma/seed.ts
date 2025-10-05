import prisma from '../src/lib/prisma';
import bcrypt from 'bcrypt';

async function main() {
  const password = await bcrypt.hash('password123', 10);
  await prisma.user.create({
    data: {
      email: 'juan@mail.com',
      password,
      name: 'Juan Pérez'
    }
  });
  const user = await prisma.user.findUnique({ where: { email: 'juan@mail.com' }});
  if (!user) return;
  await prisma.usage.createMany({
    data: [
      { userId: user.id, date: new Date('2025-09-01T10:00:00Z'), duration: 90, context: 'personal' },
      { userId: user.id, date: new Date('2025-09-02T12:00:00Z'), duration: 30, context: 'trabajo' },
      { userId: user.id, date: new Date('2025-09-05T18:00:00Z'), duration: 150, context: 'festivo' }
    ]
  });
  await prisma.emotion.create({
    data: {
      userId: user.id,
      date: new Date('2025-09-01T10:05:00Z'),
      emotion: 'Ansioso',
      comment: 'Me pasé revisando mensajes'
    }
  });
}

main()
  .catch(e => console.error(e))
  .finally(async () => { await prisma.$disconnect(); });
