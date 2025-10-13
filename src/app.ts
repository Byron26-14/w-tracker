import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import authRoutes from "./routes/auth";
import usageRoutes from "./routes/usage";
import emotionRoutes from "./routes/emotions";
import settingsRoutes from "./routes/settingsRoutes";
import alertsRoutes from "./routes/alertsRoutes";
import reportsRoutes from "./routes/reportsRoutes";


dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// Rutas principales
app.use("/api/auth", authRoutes);
app.use("/api/usage", usageRoutes);
app.use("/api/emotions", emotionRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/alerts", alertsRoutes);
app.use("/api/reports", reportsRoutes);


// Ruta raíz para probar conexión
app.get("/", (_req, res) => res.json({ ok: true, message: "W-Tracker API" }));

export default app;

