import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm, useFieldArray, FieldError } from 'react-hook-form';
import { CandidateFormData } from '../types/candidate';
import { createCandidate, uploadCandidateResume } from '../services/candidateService';
import { useToastContext } from '../context/ToastContext';
import styles from './AddCandidateForm.module.css';

const EMAIL_REGEX = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;
const PHONE_REGEX = /^[+]?[\d\s\-()]{7,15}$/;
const ALLOWED_FILE_TYPES = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

function FieldErrorMsg({ error }: { error?: FieldError }) {
  if (!error) return null;
  return (
    <span role="alert" className={styles.errorMessage}>
      {error.message}
    </span>
  );
}

const AddCandidateForm: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToastContext();
  const fileRef = useRef<HTMLInputElement>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [globalError, setGlobalError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    getValues,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CandidateFormData>({
    mode: 'onBlur',
    defaultValues: {
      educations: [],
      workExperiences: [],
    },
  });

  const { fields: educationFields, append: appendEducation, remove: removeEducation } = useFieldArray({
    control,
    name: 'educations',
  });

  const { fields: experienceFields, append: appendExperience, remove: removeExperience } = useFieldArray({
    control,
    name: 'workExperiences',
  });

  function validateFile(file: File): string | null {
    if (!ALLOWED_FILE_TYPES.includes(file.type)) {
      return 'Solo se permiten archivos PDF o DOCX';
    }
    if (file.size > MAX_FILE_SIZE) {
      return 'El archivo no puede superar los 5 MB';
    }
    return null;
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      setFileError(validateFile(file));
    } else {
      setFileError(null);
    }
  }

  async function onSubmit(data: CandidateFormData) {
    setGlobalError(null);

    // Validar archivo antes de enviar si hay uno seleccionado
    const file = fileRef.current?.files?.[0];
    if (file) {
      const err = validateFile(file);
      if (err) {
        setFileError(err);
        return;
      }
    }

    try {
      const candidate = await createCandidate(data);

      if (file) {
        try {
          await uploadCandidateResume(candidate.id, file);
        } catch {
          // El candidato fue creado; la subida del CV es opcional
          showToast('Candidato añadido, pero el CV no pudo subirse', 'warning');
          navigate('/');
          return;
        }
      }

      showToast(`Candidato ${data.firstName} ${data.lastName} añadido exitosamente`, 'success');
      navigate('/');
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === 'El candidato ya existe') {
          setError('email', { message: 'Este correo ya está registrado en el sistema' });
        } else {
          setGlobalError(error.message);
        }
      }
    }
  }

  return (
    <div className={styles.page}>
      <main id="main-content" className={styles.container}>
        <h1 className={styles.pageTitle}>Añadir Candidato</h1>

        {globalError && (
          <div className={styles.errorBanner} role="alert" aria-live="assertive">
            <span className={styles.errorBannerText}>⚠ {globalError}</span>
            <button
              className={styles.errorBannerClose}
              onClick={() => setGlobalError(null)}
              aria-label="Cerrar notificación de error"
            >
              ×
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate>

          {/* ─── DATOS PERSONALES ─── */}
          <fieldset className={styles.fieldset}>
            <legend className={styles.legend}>Datos Personales</legend>

            <div className={styles.fieldRow}>
              <div>
                <label htmlFor="firstName" className={`${styles.label} ${styles.required}`}>
                  Nombre
                </label>
                <input
                  id="firstName"
                  type="text"
                  className={`${styles.input} ${errors.firstName ? styles.inputError : ''}`}
                  aria-describedby={errors.firstName ? 'firstName-error' : undefined}
                  aria-invalid={!!errors.firstName}
                  {...register('firstName', {
                    required: 'El nombre es obligatorio',
                    minLength: { value: 2, message: 'Mínimo 2 caracteres' },
                    maxLength: { value: 50, message: 'Máximo 50 caracteres' },
                  })}
                />
                <span id="firstName-error"><FieldErrorMsg error={errors.firstName} /></span>
              </div>

              <div>
                <label htmlFor="lastName" className={`${styles.label} ${styles.required}`}>
                  Apellido
                </label>
                <input
                  id="lastName"
                  type="text"
                  className={`${styles.input} ${errors.lastName ? styles.inputError : ''}`}
                  aria-describedby={errors.lastName ? 'lastName-error' : undefined}
                  aria-invalid={!!errors.lastName}
                  {...register('lastName', {
                    required: 'El apellido es obligatorio',
                    minLength: { value: 2, message: 'Mínimo 2 caracteres' },
                    maxLength: { value: 50, message: 'Máximo 50 caracteres' },
                  })}
                />
                <span id="lastName-error"><FieldErrorMsg error={errors.lastName} /></span>
              </div>
            </div>

            <div className={styles.fieldFull}>
              <label htmlFor="email" className={`${styles.label} ${styles.required}`}>
                Correo electrónico
              </label>
              <input
                id="email"
                type="email"
                className={`${styles.input} ${errors.email ? styles.inputError : ''}`}
                aria-describedby={errors.email ? 'email-error' : undefined}
                aria-invalid={!!errors.email}
                {...register('email', {
                  required: 'El correo electrónico es obligatorio',
                  pattern: { value: EMAIL_REGEX, message: 'Introduce un correo electrónico válido' },
                })}
              />
              <span id="email-error"><FieldErrorMsg error={errors.email} /></span>
            </div>

            <div className={styles.fieldRow}>
              <div>
                <label htmlFor="phone" className={styles.label}>
                  Teléfono
                </label>
                <input
                  id="phone"
                  type="tel"
                  className={`${styles.input} ${errors.phone ? styles.inputError : ''}`}
                  aria-describedby={errors.phone ? 'phone-error' : undefined}
                  aria-invalid={!!errors.phone}
                  {...register('phone', {
                    pattern: { value: PHONE_REGEX, message: 'El teléfono debe tener entre 7 y 15 dígitos' },
                  })}
                />
                <span id="phone-error"><FieldErrorMsg error={errors.phone} /></span>
              </div>

              <div>
                <label htmlFor="address" className={styles.label}>
                  Dirección
                </label>
                <input
                  id="address"
                  type="text"
                  className={`${styles.input} ${errors.address ? styles.inputError : ''}`}
                  aria-describedby={errors.address ? 'address-error' : undefined}
                  aria-invalid={!!errors.address}
                  {...register('address', {
                    maxLength: { value: 100, message: 'La dirección no puede superar los 100 caracteres' },
                  })}
                />
                <span id="address-error"><FieldErrorMsg error={errors.address} /></span>
              </div>
            </div>
          </fieldset>

          {/* ─── EDUCACIÓN ─── */}
          <fieldset className={styles.fieldset}>
            <legend className={styles.legend}>Educación</legend>

            {educationFields.map((field, index) => (
              <div key={field.id} className={styles.entryCard}>
                <div className={styles.entryHeader}>
                  <span className={styles.entryTitle}>Educación {index + 1}</span>
                  <button
                    type="button"
                    className={styles.btnRemove}
                    onClick={() => removeEducation(index)}
                    aria-label={`Eliminar educación ${index + 1}`}
                  >
                    Eliminar
                  </button>
                </div>

                <div className={styles.fieldRow}>
                  <div>
                    <label htmlFor={`edu-institution-${index}`} className={`${styles.label} ${styles.required}`}>
                      Institución
                    </label>
                    <input
                      id={`edu-institution-${index}`}
                      type="text"
                      className={`${styles.input} ${errors.educations?.[index]?.institution ? styles.inputError : ''}`}
                      aria-invalid={!!errors.educations?.[index]?.institution}
                      {...register(`educations.${index}.institution`, {
                        required: 'El nombre de la institución es obligatorio',
                        minLength: { value: 2, message: 'Mínimo 2 caracteres' },
                      })}
                    />
                    <FieldErrorMsg error={errors.educations?.[index]?.institution} />
                  </div>

                  <div>
                    <label htmlFor={`edu-degree-${index}`} className={`${styles.label} ${styles.required}`}>
                      Título / Grado
                    </label>
                    <input
                      id={`edu-degree-${index}`}
                      type="text"
                      className={`${styles.input} ${errors.educations?.[index]?.degree ? styles.inputError : ''}`}
                      aria-invalid={!!errors.educations?.[index]?.degree}
                      {...register(`educations.${index}.degree`, {
                        required: 'El título/grado es obligatorio',
                      })}
                    />
                    <FieldErrorMsg error={errors.educations?.[index]?.degree} />
                  </div>
                </div>

                <div className={styles.fieldFull}>
                  <label htmlFor={`edu-field-${index}`} className={`${styles.label} ${styles.required}`}>
                    Campo de estudio
                  </label>
                  <input
                    id={`edu-field-${index}`}
                    type="text"
                    className={`${styles.input} ${errors.educations?.[index]?.fieldOfStudy ? styles.inputError : ''}`}
                    aria-invalid={!!errors.educations?.[index]?.fieldOfStudy}
                    {...register(`educations.${index}.fieldOfStudy`, {
                      required: 'El campo de estudio es obligatorio',
                    })}
                  />
                  <FieldErrorMsg error={errors.educations?.[index]?.fieldOfStudy} />
                </div>

                <div className={styles.fieldRow}>
                  <div>
                    <label htmlFor={`edu-start-${index}`} className={`${styles.label} ${styles.required}`}>
                      Fecha de inicio
                    </label>
                    <input
                      id={`edu-start-${index}`}
                      type="date"
                      className={`${styles.input} ${errors.educations?.[index]?.startDate ? styles.inputError : ''}`}
                      aria-invalid={!!errors.educations?.[index]?.startDate}
                      {...register(`educations.${index}.startDate`, {
                        required: 'La fecha de inicio es obligatoria',
                      })}
                    />
                    <FieldErrorMsg error={errors.educations?.[index]?.startDate} />
                  </div>

                  <div>
                    <label htmlFor={`edu-end-${index}`} className={styles.label}>
                      Fecha de fin
                    </label>
                    <input
                      id={`edu-end-${index}`}
                      type="date"
                      className={`${styles.input} ${errors.educations?.[index]?.endDate ? styles.inputError : ''}`}
                      aria-invalid={!!errors.educations?.[index]?.endDate}
                      {...register(`educations.${index}.endDate`, {
                        validate: (value) => {
                          if (!value) return true;
                          const start = getValues(`educations.${index}.startDate`);
                          if (start && new Date(value) < new Date(start)) {
                            return 'La fecha de fin debe ser posterior a la fecha de inicio';
                          }
                          return true;
                        },
                      })}
                    />
                    <FieldErrorMsg error={errors.educations?.[index]?.endDate} />
                  </div>
                </div>
              </div>
            ))}

            <button
              type="button"
              className={styles.btnAdd}
              onClick={() => appendEducation({ institution: '', degree: '', fieldOfStudy: '', startDate: '' })}
            >
              + Añadir educación
            </button>
          </fieldset>

          {/* ─── EXPERIENCIA LABORAL ─── */}
          <fieldset className={styles.fieldset}>
            <legend className={styles.legend}>Experiencia Laboral</legend>

            {experienceFields.map((field, index) => (
              <div key={field.id} className={styles.entryCard}>
                <div className={styles.entryHeader}>
                  <span className={styles.entryTitle}>Experiencia {index + 1}</span>
                  <button
                    type="button"
                    className={styles.btnRemove}
                    onClick={() => removeExperience(index)}
                    aria-label={`Eliminar experiencia ${index + 1}`}
                  >
                    Eliminar
                  </button>
                </div>

                <div className={styles.fieldRow}>
                  <div>
                    <label htmlFor={`exp-company-${index}`} className={`${styles.label} ${styles.required}`}>
                      Empresa
                    </label>
                    <input
                      id={`exp-company-${index}`}
                      type="text"
                      className={`${styles.input} ${errors.workExperiences?.[index]?.company ? styles.inputError : ''}`}
                      aria-invalid={!!errors.workExperiences?.[index]?.company}
                      {...register(`workExperiences.${index}.company`, {
                        required: 'El nombre de la empresa es obligatorio',
                        minLength: { value: 2, message: 'Mínimo 2 caracteres' },
                      })}
                    />
                    <FieldErrorMsg error={errors.workExperiences?.[index]?.company} />
                  </div>

                  <div>
                    <label htmlFor={`exp-position-${index}`} className={`${styles.label} ${styles.required}`}>
                      Cargo
                    </label>
                    <input
                      id={`exp-position-${index}`}
                      type="text"
                      className={`${styles.input} ${errors.workExperiences?.[index]?.position ? styles.inputError : ''}`}
                      aria-invalid={!!errors.workExperiences?.[index]?.position}
                      {...register(`workExperiences.${index}.position`, {
                        required: 'El cargo es obligatorio',
                      })}
                    />
                    <FieldErrorMsg error={errors.workExperiences?.[index]?.position} />
                  </div>
                </div>

                <div className={styles.fieldFull}>
                  <label htmlFor={`exp-desc-${index}`} className={styles.label}>
                    Descripción
                  </label>
                  <textarea
                    id={`exp-desc-${index}`}
                    className={`${styles.textarea} ${errors.workExperiences?.[index]?.description ? styles.inputError : ''}`}
                    aria-invalid={!!errors.workExperiences?.[index]?.description}
                    {...register(`workExperiences.${index}.description`, {
                      maxLength: { value: 500, message: 'La descripción no puede superar los 500 caracteres' },
                    })}
                  />
                  <FieldErrorMsg error={errors.workExperiences?.[index]?.description} />
                </div>

                <div className={styles.fieldRow}>
                  <div>
                    <label htmlFor={`exp-start-${index}`} className={`${styles.label} ${styles.required}`}>
                      Fecha de inicio
                    </label>
                    <input
                      id={`exp-start-${index}`}
                      type="date"
                      className={`${styles.input} ${errors.workExperiences?.[index]?.startDate ? styles.inputError : ''}`}
                      aria-invalid={!!errors.workExperiences?.[index]?.startDate}
                      {...register(`workExperiences.${index}.startDate`, {
                        required: 'La fecha de inicio es obligatoria',
                      })}
                    />
                    <FieldErrorMsg error={errors.workExperiences?.[index]?.startDate} />
                  </div>

                  <div>
                    <label htmlFor={`exp-end-${index}`} className={styles.label}>
                      Fecha de fin
                    </label>
                    <input
                      id={`exp-end-${index}`}
                      type="date"
                      className={`${styles.input} ${errors.workExperiences?.[index]?.endDate ? styles.inputError : ''}`}
                      aria-invalid={!!errors.workExperiences?.[index]?.endDate}
                      {...register(`workExperiences.${index}.endDate`, {
                        validate: (value) => {
                          if (!value) return true;
                          const start = getValues(`workExperiences.${index}.startDate`);
                          if (start && new Date(value) < new Date(start)) {
                            return 'La fecha de fin debe ser posterior a la fecha de inicio';
                          }
                          return true;
                        },
                      })}
                    />
                    <FieldErrorMsg error={errors.workExperiences?.[index]?.endDate} />
                  </div>
                </div>
              </div>
            ))}

            <button
              type="button"
              className={styles.btnAdd}
              onClick={() => appendExperience({ company: '', position: '', startDate: '' })}
            >
              + Añadir experiencia
            </button>
          </fieldset>

          {/* ─── CARGA DE CV ─── */}
          <fieldset className={styles.fieldset}>
            <legend className={styles.legend}>CV del Candidato</legend>
            <div className={styles.fieldFull}>
              <label htmlFor="resume" className={styles.label}>
                Archivo CV (PDF o DOCX)
              </label>
              <input
                id="resume"
                type="file"
                className={styles.fileInput}
                accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                ref={fileRef}
                onChange={handleFileChange}
                aria-describedby="resume-hint resume-error"
              />
              <span id="resume-hint" className={styles.fileHint}>
                Archivos aceptados: PDF, DOCX. Tamaño máximo: 5 MB.
              </span>
              {fileError && (
                <span id="resume-error" role="alert" className={styles.errorMessage}>
                  {fileError}
                </span>
              )}
            </div>
          </fieldset>

          {/* ─── ACCIONES ─── */}
          <div className={styles.formActions}>
            <button
              type="button"
              className={styles.btnSecondary}
              onClick={() => navigate('/')}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className={styles.btnPrimary}
              disabled={isSubmitting}
              aria-busy={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <span className={styles.spinner} aria-hidden="true" />
                  Guardando...
                </>
              ) : (
                'Guardar Candidato'
              )}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
};

export default AddCandidateForm;
