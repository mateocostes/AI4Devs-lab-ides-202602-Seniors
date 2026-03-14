import { Request, Response, NextFunction } from 'express';
import { findCandidateById } from './candidateRepository';
import prisma from '../index';
import { uploadResume } from './uploadConfig';
import path from 'path';

export function uploadCandidateResume(req: Request, res: Response, next: NextFunction): void {
  const candidateId = parseInt(req.params.id, 10);

  if (isNaN(candidateId)) {
    res.status(400).json({ success: false, error: 'ID de candidato inválido' });
    return;
  }

  // Ejecutamos Multer manualmente para capturar sus errores
  uploadResume(req, res, async (err) => {
    if (err) {
      if (err.message === 'Tipo de archivo no permitido. Solo se aceptan PDF y DOCX.') {
        res.status(400).json({ success: false, error: err.message });
        return;
      }
      if (err.code === 'LIMIT_FILE_SIZE') {
        res.status(400).json({ success: false, error: 'El archivo supera el tamaño máximo permitido de 5 MB' });
        return;
      }
      next(err);
      return;
    }

    try {
      const candidate = await findCandidateById(candidateId);
      if (!candidate) {
        res.status(404).json({ success: false, error: 'Candidato no encontrado' });
        return;
      }

      if (!req.file) {
        res.status(400).json({ success: false, error: 'No se recibió ningún archivo' });
        return;
      }

      const filePath = path.join('uploads/resumes', req.file.filename).replace(/\\/g, '/');

      const resume = await prisma.resume.create({
        data: {
          filePath,
          fileType: req.file.mimetype,
          candidateId,
        },
      });

      res.status(201).json({
        success: true,
        data: {
          resumeId: resume.id,
          filePath: resume.filePath,
          fileType: resume.fileType,
        },
      });
    } catch (error) {
      next(error);
    }
  });
}
