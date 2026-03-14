import { Request, Response, NextFunction } from 'express';

const EMAIL_REGEX = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;
const PHONE_REGEX = /^[+]?[\d\s\-()]{7,15}$/;

function sanitizeString(str: string): string {
  return str.trim().replace(/[\x00-\x1F\x7F]/g, '');
}

export function validateCandidateInput(req: Request, res: Response, next: NextFunction): void {
  const errors: string[] = [];
  const body = req.body;

  // Sanitizar y validar datos personales
  if (!body.firstName || typeof body.firstName !== 'string' || body.firstName.trim() === '') {
    errors.push('El nombre es obligatorio');
  } else {
    body.firstName = sanitizeString(body.firstName);
    if (body.firstName.length < 2) errors.push('El nombre debe tener al menos 2 caracteres');
    if (body.firstName.length > 50) errors.push('El nombre no puede superar los 50 caracteres');
  }

  if (!body.lastName || typeof body.lastName !== 'string' || body.lastName.trim() === '') {
    errors.push('El apellido es obligatorio');
  } else {
    body.lastName = sanitizeString(body.lastName);
    if (body.lastName.length < 2) errors.push('El apellido debe tener al menos 2 caracteres');
    if (body.lastName.length > 50) errors.push('El apellido no puede superar los 50 caracteres');
  }

  if (!body.email || typeof body.email !== 'string' || body.email.trim() === '') {
    errors.push('El correo electrónico es obligatorio');
  } else {
    body.email = sanitizeString(body.email).toLowerCase();
    if (!EMAIL_REGEX.test(body.email)) {
      errors.push('Introduce un correo electrónico válido');
    }
  }

  if (body.phone !== undefined && body.phone !== null && body.phone !== '') {
    body.phone = sanitizeString(String(body.phone));
    if (!PHONE_REGEX.test(body.phone)) {
      errors.push('El teléfono debe tener entre 7 y 15 dígitos');
    }
  }

  if (body.address) {
    body.address = sanitizeString(String(body.address));
    if (body.address.length > 100) {
      errors.push('La dirección no puede superar los 100 caracteres');
    }
  }

  // Validar educaciones
  if (body.educations && Array.isArray(body.educations)) {
    body.educations.forEach((edu: Record<string, unknown>, i: number) => {
      if (!edu.institution || String(edu.institution).trim() === '') {
        errors.push(`Educación ${i + 1}: el nombre de la institución es obligatorio`);
      }
      if (!edu.degree || String(edu.degree).trim() === '') {
        errors.push(`Educación ${i + 1}: el título/grado es obligatorio`);
      }
      if (!edu.fieldOfStudy || String(edu.fieldOfStudy).trim() === '') {
        errors.push(`Educación ${i + 1}: el campo de estudio es obligatorio`);
      }
      if (!edu.startDate) {
        errors.push(`Educación ${i + 1}: la fecha de inicio es obligatoria`);
      } else if (isNaN(Date.parse(String(edu.startDate)))) {
        errors.push(`Educación ${i + 1}: la fecha de inicio no es válida`);
      }
      if (edu.endDate && edu.startDate) {
        if (new Date(String(edu.endDate)) < new Date(String(edu.startDate))) {
          errors.push(`Educación ${i + 1}: la fecha de fin debe ser posterior a la fecha de inicio`);
        }
      }
    });
  }

  // Validar experiencias laborales
  if (body.workExperiences && Array.isArray(body.workExperiences)) {
    body.workExperiences.forEach((exp: Record<string, unknown>, i: number) => {
      if (!exp.company || String(exp.company).trim() === '') {
        errors.push(`Experiencia ${i + 1}: el nombre de la empresa es obligatorio`);
      }
      if (!exp.position || String(exp.position).trim() === '') {
        errors.push(`Experiencia ${i + 1}: el cargo es obligatorio`);
      }
      if (!exp.startDate) {
        errors.push(`Experiencia ${i + 1}: la fecha de inicio es obligatoria`);
      } else if (isNaN(Date.parse(String(exp.startDate)))) {
        errors.push(`Experiencia ${i + 1}: la fecha de inicio no es válida`);
      }
      if (exp.endDate && exp.startDate) {
        if (new Date(String(exp.endDate)) < new Date(String(exp.startDate))) {
          errors.push(`Experiencia ${i + 1}: la fecha de fin debe ser posterior a la fecha de inicio`);
        }
      }
    });
  }

  if (errors.length > 0) {
    res.status(400).json({ success: false, errors });
    return;
  }

  next();
}
