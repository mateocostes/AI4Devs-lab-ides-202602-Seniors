import request from 'supertest';
import { app } from '../index';
import * as candidateService from '../candidate/candidateService';

jest.mock('../candidate/candidateService');

const mockedService = candidateService as jest.Mocked<typeof candidateService>;

const mockCandidate = {
  id: 1,
  firstName: 'Ana',
  lastName: 'García',
  email: 'ana@example.com',
  phone: null,
  address: null,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  educations: [],
  workExperiences: [],
  resumes: [],
};

const validBody = {
  firstName: 'Ana',
  lastName: 'García',
  email: 'ana@example.com',
};

afterEach(() => {
  jest.clearAllMocks();
});

describe('POST /api/candidates', () => {
  it('devuelve 201 con datos válidos', async () => {
    mockedService.addCandidate.mockResolvedValue(mockCandidate as any);

    const res = await request(app).post('/api/candidates').send(validBody);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.id).toBe(1);
    expect(res.body.data.email).toBe('ana@example.com');
  });

  it('devuelve 400 con email inválido', async () => {
    const res = await request(app)
      .post('/api/candidates')
      .send({ ...validBody, email: 'no-es-un-email' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.errors).toBeDefined();
    expect(res.body.errors.some((e: string) => e.includes('correo'))).toBe(true);
  });

  it('devuelve 400 sin firstName', async () => {
    const res = await request(app)
      .post('/api/candidates')
      .send({ lastName: 'García', email: 'ana@example.com' });

    expect(res.status).toBe(400);
    expect(res.body.errors.some((e: string) => e.includes('nombre'))).toBe(true);
  });

  it('devuelve 409 cuando el candidato ya existe', async () => {
    mockedService.addCandidate.mockRejectedValue(new Error('El candidato ya existe'));

    const res = await request(app).post('/api/candidates').send(validBody);

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toBe('El candidato ya existe');
  });

  it('devuelve 400 sin body', async () => {
    const res = await request(app).post('/api/candidates').send({});

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('devuelve 201 con educaciones y experiencias válidas', async () => {
    const fullBody = {
      ...validBody,
      educations: [{
        institution: 'Universidad Complutense',
        degree: 'Licenciatura',
        fieldOfStudy: 'Informática',
        startDate: '2015-09-01',
        endDate: '2020-06-30',
      }],
      workExperiences: [{
        company: 'Accenture',
        position: 'Desarrollador',
        startDate: '2020-09-01',
      }],
    };

    mockedService.addCandidate.mockResolvedValue({ ...mockCandidate, ...fullBody } as any);

    const res = await request(app).post('/api/candidates').send(fullBody);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
  });
});
