import { Router } from 'express';
import { validateCandidateInput } from './validateCandidateInput';
import { addCandidateController } from './candidateController';
import { uploadCandidateResume } from './resumeController';

const router = Router();

router.post('/', validateCandidateInput, addCandidateController);
router.post('/:id/resume', uploadCandidateResume);

export default router;
