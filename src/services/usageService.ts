import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

export async function registerUsage(userId: number, minutes: number) {
  // Guarda el uso
  await prisma.usage.create({
    data: {
      userId,
      duration: minutes,
    },
  });

  // Calcula el total de minutos usados hoy
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const totalToday = await prisma.usage.aggregate({
    _sum: { duration: true },
    where: {
      userId,
      createdAt: { gte: today },
    },
  });

  const totalUsed = totalToday._sum.duration ?? 0;

  // Obtiene el límite del usuario
  const settings = await prisma.userSettings.findUnique({
    where: { userId },
  });

  const limit = settings?.limitTime ?? 120;

  // Verifica si superó el límite
  if (totalUsed > limit) {
    const message =
      "Has superado tu límite de uso diario. Tómate un descanso 🧘‍♂️";

    // Crea una alerta
    await prisma.alert.create({
      data: {
        userId,
        message,
      },
    });

    return { alert: true, message };
  }

  return {
    alert: false,
    message: "Uso registrado correctamente.",
  };
}
