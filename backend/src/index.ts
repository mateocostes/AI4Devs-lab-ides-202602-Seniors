import { Request, Response, NextFunction } from 'express';
import express from 'express';
import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import candidateRouter from './candidate/candidateRoutes';

dotenv.config();
const prisma = new PrismaClient();

export const app = express();
export default prisma;

const port = process.env.PORT || 3010;

// Seguridad: cabeceras HTTP
app.use(helmet());

// CORS: solo acepta el origen del frontend
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Parseo de JSON con límite de tamaño
app.use(express.json({ limit: '10kb' }));

// Rate limiting global: 100 peticiones por IP cada 15 minutos
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { success: false, error: 'Demasiadas solicitudes. Inténtalo más tarde.' },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(globalLimiter);

// Rate limiting estricto para candidatos: 10 peticiones por IP cada hora
const candidateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  message: { success: false, error: 'Demasiadas solicitudes. Inténtalo más tarde.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Rutas
app.get('/', (req, res) => {
  res.send('Hola LTI!');
});

app.use('/api/candidates', candidateLimiter, candidateRouter);

// Middleware de errores global
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ success: false, error: 'Error interno del servidor' });
});

// Solo arrancar el servidor si no estamos en entorno de test
if (process.env.NODE_ENV !== 'test') {
  app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
  });
}
