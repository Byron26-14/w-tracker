import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import prisma from '../lib/prisma';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// Registra un uso (minutos)
router.post('/',
  authMiddleware,
  body('date').isISO8601(),
  body('duration').isInt({ min: 1 }),
  body('context').isIn(['trabajo','personal','festivo']),
  async (req: any, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { date, duration, context } = req.body;
    try {
      const usage = await prisma.usage.create({
        data: {
          userId: req.userId,
          date: new Date(date),
          duration: Number(duration),
          context
        }
      });
      res.status(201).json(usage);
    } catch (err:any) {
      console.error(err);
      res.status(500).json({ error: 'Error interno' });
    }
  }
);

// Obtener resumen básico
router.get('/summary', authMiddleware, async (req: any, res) => {
  const usages = await prisma.usage.findMany({
    where: { userId: req.userId },
    orderBy: { date: 'desc' }
  });
  res.json({ count: usages.length, usages });
});

export default router;
