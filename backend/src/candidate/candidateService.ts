import { CreateCandidateDto, CandidateResponseDto } from './candidateDto';
import { createCandidate, findCandidateByEmail } from './candidateRepository';

export async function addCandidate(dto: CreateCandidateDto): Promise<CandidateResponseDto> {
  const existing = await findCandidateByEmail(dto.email);
  if (existing) {
    throw new Error('El candidato ya existe');
  }

  return createCandidate(dto);
}
