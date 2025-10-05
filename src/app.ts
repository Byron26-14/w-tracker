import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth';
import usageRoutes from './routes/usage';
import emotionRoutes from './routes/emotions';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/usage', usageRoutes);
app.use('/api/emotions', emotionRoutes);

app.get('/', (_, res) => res.json({ ok: true, message: 'W-Tracker API' }));

export default app;
