export interface EducationDto {
  institution: string;
  degree: string;
  fieldOfStudy: string;
  startDate: string;
  endDate?: string;
}

export interface WorkExperienceDto {
  company: string;
  position: string;
  description?: string;
  startDate: string;
  endDate?: string;
}

export interface CreateCandidateDto {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  address?: string;
  educations?: EducationDto[];
  workExperiences?: WorkExperienceDto[];
}

export interface EducationResponseDto {
  id: number;
  institution: string;
  degree: string;
  fieldOfStudy: string;
  startDate: Date;
  endDate: Date | null;
}

export interface WorkExperienceResponseDto {
  id: number;
  company: string;
  position: string;
  description: string | null;
  startDate: Date;
  endDate: Date | null;
}

export interface ResumeResponseDto {
  id: number;
  filePath: string;
  fileType: string;
  uploadedAt: Date;
}

export interface CandidateResponseDto {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  address: string | null;
  createdAt: Date;
  updatedAt: Date;
  educations: EducationResponseDto[];
  workExperiences: WorkExperienceResponseDto[];
  resumes: ResumeResponseDto[];
}
