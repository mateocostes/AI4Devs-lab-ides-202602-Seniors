import prisma from '../index';
import { CreateCandidateDto, CandidateResponseDto } from './candidateDto';

export async function createCandidate(data: CreateCandidateDto): Promise<CandidateResponseDto> {
  const candidate = await prisma.candidate.create({
    data: {
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      phone: data.phone ?? null,
      address: data.address ?? null,
      educations: data.educations
        ? {
            create: data.educations.map((edu) => ({
              institution: edu.institution,
              degree: edu.degree,
              fieldOfStudy: edu.fieldOfStudy,
              startDate: new Date(edu.startDate),
              endDate: edu.endDate ? new Date(edu.endDate) : null,
            })),
          }
        : undefined,
      workExperiences: data.workExperiences
        ? {
            create: data.workExperiences.map((exp) => ({
              company: exp.company,
              position: exp.position,
              description: exp.description ?? null,
              startDate: new Date(exp.startDate),
              endDate: exp.endDate ? new Date(exp.endDate) : null,
            })),
          }
        : undefined,
    },
    include: {
      educations: true,
      workExperiences: true,
      resumes: true,
    },
  });

  return candidate;
}

export async function findCandidateById(id: number): Promise<CandidateResponseDto | null> {
  return prisma.candidate.findUnique({
    where: { id },
    include: {
      educations: true,
      workExperiences: true,
      resumes: true,
    },
  });
}

export async function findCandidateByEmail(email: string): Promise<CandidateResponseDto | null> {
  return prisma.candidate.findUnique({
    where: { email },
    include: {
      educations: true,
      workExperiences: true,
      resumes: true,
    },
  });
}
