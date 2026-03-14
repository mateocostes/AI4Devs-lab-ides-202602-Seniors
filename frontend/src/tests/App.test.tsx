import React from 'react';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { ToastProvider } from '../context/ToastContext';
import App from '../App';

function renderWithProviders(ui: React.ReactElement) {
  return render(
    <BrowserRouter>
      <ToastProvider>
        {ui}
      </ToastProvider>
    </BrowserRouter>
  );
}

test('renderiza el dashboard correctamente', () => {
  renderWithProviders(<App />);
  expect(screen.getByText(/LTI — Sistema ATS/i)).toBeInTheDocument();
});
