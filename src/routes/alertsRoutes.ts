import { Router, Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { authenticateToken } from "../middleware/authMiddleware";

const prisma = new PrismaClient();
const router = Router();

/**
 * 📋 Obtener todas las alertas del usuario autenticado
 */
router.get("/", authenticateToken, async (req: any, res: Response) => {
  try {
    const userId = req.user.id;

    const alerts = await prisma.alert.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    res.json(alerts);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al obtener alertas" });
  }
});

/**
 * ✅ Marcar una alerta como resuelta
 */
router.put("/:id/resolve", authenticateToken, async (req: any, res: Response) => {
  try {
    const userId = req.user.id;
    const alertId = parseInt(req.params.id);

    const alert = await prisma.alert.updateMany({
      where: { id: alertId, userId },
      data: { resolved: true },
    });

    res.json({ message: "Alerta marcada como resuelta", alert });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al actualizar alerta" });
  }
});

/**
 * ⚙️ Generar alerta automáticamente (cuando se excede el límite)
 * Este endpoint se puede llamar desde el frontend o desde el servicio de uso.
 */
router.post("/generate", authenticateToken, async (req: any, res: Response) => {
  try {
    const userId = req.user.id;
    const { message } = req.body;

    const alert = await prisma.alert.create({
      data: {
        userId,
        message: message || "Límite de tiempo superado",
      },
    });

    res.json(alert);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al generar alerta" });
  }
});

export default router;
