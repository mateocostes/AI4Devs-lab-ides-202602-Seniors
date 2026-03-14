import { Request, Response, NextFunction } from 'express';
import { addCandidate } from './candidateService';

export async function addCandidateController(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const candidate = await addCandidate(req.body);
    res.status(201).json({ success: true, data: candidate });
  } catch (error) {
    if (error instanceof Error && error.message === 'El candidato ya existe') {
      res.status(409).json({ success: false, error: error.message });
      return;
    }
    next(error);
  }
}
