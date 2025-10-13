import app from './app';
import alertsRoutes from "./routes/alertsRoutes";
import settingsRoutes from "./routes/settingsRoutes";


// 🔹 Registrar las rutas antes de iniciar el servidor
app.use("/api/alerts", alertsRoutes);
app.use("/api/settings", settingsRoutes);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`✅ Server listening on port ${PORT}`));


