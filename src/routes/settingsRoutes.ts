import { Router, Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { authenticateToken } from "../middleware/authMiddleware";

const prisma = new PrismaClient();
const router = Router();

/**
 * Obtener configuración del usuario actual
 */
router.get("/", authenticateToken, async (req: any, res: Response) => {
  try {
    const userId = req.user.id;

    const settings = await prisma.userSettings.findUnique({
      where: { userId },
    });

    if (!settings) {
      // Si el usuario aún no tiene configuración, se crea por defecto
      const newSettings = await prisma.userSettings.create({
        data: {
          userId,
          dailyLimit: 120,
          weeklyLimit: 840,
          notifications: true,
          theme: "light",
        },
      });
      return res.json(newSettings);
    }

    res.json(settings);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al obtener configuración" });
  }
});

/**
 * Actualizar configuración del usuario
 */
router.put("/", authenticateToken, async (req: any, res: Response) => {
  try {
    const userId = req.user.id;
    const { dailyLimit, weeklyLimit, notifications, theme } = req.body;

    const updated = await prisma.userSettings.upsert({
      where: { userId },
      update: {
        dailyLimit,
        weeklyLimit,
        notifications,
        theme,
      },
      create: {
        userId,
        dailyLimit: dailyLimit || 120,
        weeklyLimit: weeklyLimit || 840,
        notifications: notifications ?? true,
        theme: theme || "light",
      },
    });

    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al actualizar configuración" });
  }
});

export default router;
