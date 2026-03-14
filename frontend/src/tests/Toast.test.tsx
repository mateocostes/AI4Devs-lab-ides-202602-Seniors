import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import Toast from '../components/Toast';

afterEach(() => jest.clearAllMocks());

describe('Toast', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('renderiza el mensaje correctamente', () => {
    render(<Toast message="Candidato añadido" type="success" onClose={jest.fn()} />);
    expect(screen.getByText('Candidato añadido')).toBeInTheDocument();
  });

  it('llama a onClose al hacer clic en el botón', () => {
    const onClose = jest.fn();
    render(<Toast message="test" type="success" onClose={onClose} />);
    fireEvent.click(screen.getByRole('button', { name: /cerrar notificación/i }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('llama a onClose automáticamente después de la duración', () => {
    const onClose = jest.fn();
    render(<Toast message="test" type="success" onClose={onClose} duration={4000} />);
    act(() => { jest.advanceTimersByTime(4000); });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('renderiza tipo error con estilos correctos', () => {
    render(<Toast message="Error" type="error" onClose={jest.fn()} />);
    expect(screen.getByText('Error')).toBeInTheDocument();
    expect(screen.getByText('✗')).toBeInTheDocument();
  });

  it('renderiza tipo warning correctamente', () => {
    render(<Toast message="Aviso" type="warning" onClose={jest.fn()} />);
    expect(screen.getByText('Aviso')).toBeInTheDocument();
    expect(screen.getByText('⚠')).toBeInTheDocument();
  });
});
