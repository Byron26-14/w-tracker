import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import prisma from '../lib/prisma';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// Registrar emoción diaria
router.post('/',
  authMiddleware,
  body('date').isISO8601(),
  body('emotion').isIn(['Feliz','Triste','Neutro','Ansioso','Enojado']),
  async (req: any, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { date, emotion, comment } = req.body;
    try {
      const e = await prisma.emotion.create({
        data: {
          userId: req.userId,
          date: new Date(date),
          emotion,
          comment
        }
      });
      res.status(201).json(e);
    } catch (err:any) {
      console.error(err);
      res.status(500).json({ error: 'Error interno' });
    }
  }
);

export default router;
