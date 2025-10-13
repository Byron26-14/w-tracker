import { Router, Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { authenticateToken } from "../middleware/authMiddleware";

const prisma = new PrismaClient();
const router = Router();

/**
 * Registrar tiempo de uso
 */
router.post("/", authenticateToken, async (req: any, res: Response) => {
  try {
    const userId = req.user.id;
    const { duration, context } = req.body; // minutos y tipo de uso (ej. "trabajo", "personal")

    if (!duration || duration <= 0) {
      return res.status(400).json({ error: "Duración inválida" });
    }

    // 1️⃣ Registrar el uso
    const usage = await prisma.usageRecord.create({
      data: {
        userId,
        duration,
        context,
      },
    });

    // 2️⃣ Obtener configuración del usuario
    const settings = await prisma.userSettings.findUnique({
      where: { userId },
    });

    // Si no tiene configuración, crear una por defecto
    const userSettings =
      settings ||
      (await prisma.userSettings.create({
        data: {
          userId,
          dailyLimit: 120,
          weeklyLimit: 840,
          notifications: true,
          theme: "light",
        },
      }));

    // 3️⃣ Calcular tiempo total del día y semana
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay()); // Lunes como inicio

    const dailyUsage = await prisma.usageRecord.aggregate({
      where: {
        userId,
        createdAt: {
          gte: today,
        },
      },
      _sum: { duration: true },
    });

    const weeklyUsage = await prisma.usageRecord.aggregate({
      where: {
        userId,
        createdAt: {
          gte: startOfWeek,
        },
      },
      _sum: { duration: true },
    });

    const totalDaily = dailyUsage._sum.duration || 0;
    const totalWeekly = weeklyUsage._sum.duration || 0;

    // 4️⃣ Comprobar límites y generar alertas si es necesario
    let alertsCreated: string[] = [];

    if (userSettings.notifications) {
      if (totalDaily > (userSettings.dailyLimit || 0)) {
        const message = `⚠️ Has superado tu límite diario de ${userSettings.dailyLimit} minutos. Tiempo actual: ${totalDaily} minutos.`;
        await prisma.alert.create({ data: { userId, message } });
        alertsCreated.push("diario");
      }

      if (totalWeekly > (userSettings.weeklyLimit || 0)) {
        const message = `⚠️ Has superado tu límite semanal de ${userSettings.weeklyLimit} minutos. Tiempo actual: ${totalWeekly} minutos.`;
        await prisma.alert.create({ data: { userId, message } });
        alertsCreated.push("semanal");
      }
    }

    // 5️⃣ Responder
    res.json({
      message: "Uso registrado correctamente",
      usage,
      totalDaily,
      totalWeekly,
      alertsCreated,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al registrar uso" });
  }
});

/**
 * Obtener resumen de uso (día, semana, mes)
 */
router.get("/summary", authenticateToken, async (req: any, res: Response) => {
  try {
    const userId = req.user.id;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay());

    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    const [dailyUsage, weeklyUsage, monthlyUsage] = await Promise.all([
      prisma.usageRecord.aggregate({
        where: { userId, createdAt: { gte: today } },
        _sum: { duration: true },
      }),
      prisma.usageRecord.aggregate({
        where: { userId, createdAt: { gte: startOfWeek } },
        _sum: { duration: true },
      }),
      prisma.usageRecord.aggregate({
        where: { userId, createdAt: { gte: startOfMonth } },
        _sum: { duration: true },
      }),
    ]);

    res.json({
      daily: dailyUsage._sum.duration || 0,
      weekly: weeklyUsage._sum.duration || 0,
      monthly: monthlyUsage._sum.duration || 0,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al obtener resumen de uso" });
  }
});

export default router;

