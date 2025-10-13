import { Router, Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { authenticateToken } from "../middleware/authMiddleware";
import { createObjectCsvWriter } from "csv-writer";
import fs from "fs";
import path from "path";
import PDFDocument from "pdfkit";

const prisma = new PrismaClient();
const router = Router();

/**
 * 📄 Exportar registros de uso en CSV
 */
router.get("/usage/csv", authenticateToken, async (req: any, res: Response) => {
  try {
    const userId = req.user.id;

    const records = await prisma.usageRecord.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    if (records.length === 0) {
      return res.status(404).json({ error: "No hay registros de uso." });
    }

    const filePath = path.join(__dirname, "../../reports/usage_report.csv");

    const csvWriter = createObjectCsvWriter({
      path: filePath,
      header: [
        { id: "id", title: "ID" },
        { id: "context", title: "Contexto" },
        { id: "duration", title: "Duración (min)" },
        { id: "createdAt", title: "Fecha" },
      ],
    });

    await csvWriter.writeRecords(
      records.map((r) => ({
        id: r.id,
        context: r.context,
        duration: r.duration,
        createdAt: r.createdAt.toISOString().split("T")[0],
      }))
    );

    res.download(filePath);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al generar reporte CSV" });
  }
});

/**
 * 📘 Exportar registros de emociones en PDF
 */
router.get("/emotions/pdf", authenticateToken, async (req: any, res: Response) => {
  try {
    const userId = req.user.id;

    const emotions = await prisma.emotion.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    if (emotions.length === 0) {
      return res.status(404).json({ error: "No hay registros de emociones." });
    }

    const filePath = path.join(__dirname, "../../reports/emotions_report.pdf");
    const pdf = new PDFDocument();
    const stream = fs.createWriteStream(filePath);
    pdf.pipe(stream);

    pdf.fontSize(20).text("Reporte de Emociones - W-Tracker", { align: "center" });
    pdf.moveDown();

    emotions.forEach((e) => {
      pdf.fontSize(12).text(
        `😃 Emoción: ${e.type} | Comentario: ${e.comment || "Sin comentario"} | Fecha: ${
          e.createdAt.toISOString().split("T")[0]
        }`
      );
      pdf.moveDown(0.5);
    });

    pdf.end();

    stream.on("finish", () => {
      res.download(filePath);
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al generar reporte PDF" });
  }
});

export default router;
