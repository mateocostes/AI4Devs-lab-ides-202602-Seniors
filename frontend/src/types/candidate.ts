export interface EducationFormData {
  institution: string;
  degree: string;
  fieldOfStudy: string;
  startDate: string;
  endDate?: string;
}

export interface WorkExperienceFormData {
  company: string;
  position: string;
  description?: string;
  startDate: string;
  endDate?: string;
}

export interface CandidateFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  address?: string;
  educations: EducationFormData[];
  workExperiences: WorkExperienceFormData[];
}

export interface ResumeResponse {
  resumeId: number;
  filePath: string;
  fileType: string;
}

export interface CandidateResponse {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  address: string | null;
  createdAt: string;
  updatedAt: string;
  educations: EducationFormData[];
  workExperiences: WorkExperienceFormData[];
  resumes: ResumeResponse[];
}
