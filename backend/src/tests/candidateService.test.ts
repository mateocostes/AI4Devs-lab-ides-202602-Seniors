import { addCandidate } from '../candidate/candidateService';
import * as candidateRepository from '../candidate/candidateRepository';
import { CandidateResponseDto, CreateCandidateDto } from '../candidate/candidateDto';

jest.mock('../candidate/candidateRepository');

const mockedRepo = candidateRepository as jest.Mocked<typeof candidateRepository>;

const mockCandidate: CandidateResponseDto = {
  id: 1,
  firstName: 'Ana',
  lastName: 'García',
  email: 'ana@example.com',
  phone: null,
  address: null,
  createdAt: new Date(),
  updatedAt: new Date(),
  educations: [],
  workExperiences: [],
  resumes: [],
};

const validDto: CreateCandidateDto = {
  firstName: 'Ana',
  lastName: 'García',
  email: 'ana@example.com',
};

afterEach(() => {
  jest.clearAllMocks();
});

describe('addCandidate', () => {
  it('crea el candidato correctamente cuando el email no existe', async () => {
    mockedRepo.findCandidateByEmail.mockResolvedValue(null);
    mockedRepo.createCandidate.mockResolvedValue(mockCandidate);

    const result = await addCandidate(validDto);

    expect(mockedRepo.findCandidateByEmail).toHaveBeenCalledWith('ana@example.com');
    expect(mockedRepo.createCandidate).toHaveBeenCalledWith(validDto);
    expect(result).toEqual(mockCandidate);
  });

  it('lanza error cuando el email ya está registrado', async () => {
    mockedRepo.findCandidateByEmail.mockResolvedValue(mockCandidate);

    await expect(addCandidate(validDto)).rejects.toThrow('El candidato ya existe');
    expect(mockedRepo.createCandidate).not.toHaveBeenCalled();
  });

  it('propaga errores inesperados del repositorio', async () => {
    mockedRepo.findCandidateByEmail.mockResolvedValue(null);
    mockedRepo.createCandidate.mockRejectedValue(new Error('DB connection failed'));

    await expect(addCandidate(validDto)).rejects.toThrow('DB connection failed');
  });
});
