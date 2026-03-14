import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Dashboard from '../pages/Dashboard';

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

afterEach(() => jest.clearAllMocks());

describe('Dashboard', () => {
  it('renderiza el título y el botón de añadir candidato', () => {
    render(<MemoryRouter><Dashboard /></MemoryRouter>);
    expect(screen.getByText(/LTI — Sistema ATS/i)).toBeInTheDocument();
    expect(screen.getByText(/Panel del Reclutador/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /añadir nuevo candidato/i })).toBeInTheDocument();
  });

  it('navega a /candidates/new al hacer clic en el botón', () => {
    render(<MemoryRouter><Dashboard /></MemoryRouter>);
    fireEvent.click(screen.getByRole('button', { name: /añadir nuevo candidato/i }));
    expect(mockNavigate).toHaveBeenCalledWith('/candidates/new');
  });
});
