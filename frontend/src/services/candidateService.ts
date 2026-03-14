import { CandidateFormData, CandidateResponse, ResumeResponse } from '../types/candidate';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3010';

export async function createCandidate(data: CandidateFormData): Promise<CandidateResponse> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}/api/candidates`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
  } catch {
    throw new Error('Error de conexión con el servidor. Inténtalo de nuevo.');
  }

  const json = await response.json();

  if (response.status === 400) {
    throw new Error((json.errors as string[])?.join('. ') || 'Datos inválidos');
  }
  if (response.status === 409) {
    throw new Error(json.error || 'El candidato ya existe');
  }
  if (!response.ok) {
    throw new Error('Error de conexión con el servidor. Inténtalo de nuevo.');
  }

  return json.data as CandidateResponse;
}

export async function uploadCandidateResume(candidateId: number, file: File): Promise<ResumeResponse> {
  const formData = new FormData();
  formData.append('resume', file);

  let response: Response;
  try {
    response = await fetch(`${API_URL}/api/candidates/${candidateId}/resume`, {
      method: 'POST',
      body: formData,
    });
  } catch {
    throw new Error('Error de conexión con el servidor. Inténtalo de nuevo.');
  }

  const json = await response.json();

  if (!response.ok) {
    throw new Error(json.error || 'No se pudo subir el archivo');
  }

  return json.data as ResumeResponse;
}
