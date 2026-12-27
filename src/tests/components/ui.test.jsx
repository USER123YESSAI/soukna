import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, renderHook, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Card from '../../components/ui/Card';
import Pagination from '../../components/ui/Pagination';
import ErrorBoundary from '../../components/layout/ErrorBoundary';
import { usePagination } from '../../hooks/usePagination';

describe('Button component', () => {
  it('renders label and handles click', () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Acheter</Button>);
    const btn = screen.getByRole('button', { name: /acheter/i });
    fireEvent.click(btn);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('sets aria-busy and disables interaction when loading', () => {
    render(<Button loading>Chargement</Button>);
    const btn = screen.getByRole('button', { name: /chargement/i });
    expect(btn).toBeDisabled();
    expect(btn).toHaveAttribute('aria-busy', 'true');
  });

  it('renders as router link when "to" prop is passed', () => {
    render(
      <MemoryRouter>
        <Button to="/products">Catalogue</Button>
      </MemoryRouter>
    );
    const link = screen.getByRole('link', { name: /catalogue/i });
    expect(link).toHaveAttribute('href', '/products');
  });
});

describe('Input component', () => {
  it('associates label, error message, and aria attributes', () => {
    render(<Input label="Email" error="Adresse invalide" />);
    const input = screen.getByLabelText(/email/i);
    expect(input).toHaveAttribute('aria-invalid', 'true');
    const errorEl = screen.getByRole('alert');
    expect(errorEl).toHaveTextContent('Adresse invalide');
    expect(input).toHaveAttribute('aria-describedby', errorEl.id);
  });

  it('associates helperText via aria-describedby when no error', () => {
    render(<Input label="Téléphone" helperText="Format international" />);
    const input = screen.getByLabelText(/téléphone/i);
    expect(input).not.toHaveAttribute('aria-invalid');
    const helper = screen.getByText(/format international/i);
    expect(input).toHaveAttribute('aria-describedby', helper.id);
  });
});

describe('Card component', () => {
  it('supports keyboard activation when clickable', () => {
    const onClick = vi.fn();
    render(<Card onClick={onClick}>Produit</Card>);
    const card = screen.getByRole('button', { name: /produit/i });
    fireEvent.keyDown(card, { key: 'Enter' });
    fireEvent.keyDown(card, { key: ' ' });
    expect(onClick).toHaveBeenCalledTimes(2);
  });
});

describe('Pagination component', () => {
  it('returns null when only one page exists', () => {
    const { container } = render(
      <Pagination pagination={{ current_page: 1, last_page: 1 }} onPageChange={vi.fn()} />
    );
    expect(container.firstChild).toBeNull();
  });

  it('marks active page with aria-current and navigates', () => {
    const onPageChange = vi.fn();
    render(
      <Pagination pagination={{ current_page: 2, last_page: 4 }} onPageChange={onPageChange} />
    );
    expect(screen.getByRole('button', { name: 'Page 2' })).toHaveAttribute('aria-current', 'page');
    fireEvent.click(screen.getByRole('button', { name: /page suivante/i }));
    expect(onPageChange).toHaveBeenCalledWith(3);
    fireEvent.click(screen.getByRole('button', { name: /page précédente/i }));
    expect(onPageChange).toHaveBeenCalledWith(1);
  });
});

describe('ErrorBoundary component', () => {
  it('catches rendering errors and displays fallback alert', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    function Broken() {
      throw new Error('Crash test');
    }
    render(
      <ErrorBoundary>
        <Broken />
      </ErrorBoundary>
    );
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText(/une erreur inattendue est survenue/i)).toBeInTheDocument();
    consoleSpy.mockRestore();
  });
});

describe('usePagination hook', () => {
  it('clamps page to >= 1 and resets properly', () => {
    const { result } = renderHook(() => usePagination(1));
    act(() => result.current.setPage(3));
    expect(result.current.page).toBe(3);
    act(() => result.current.setPage(0));
    expect(result.current.page).toBe(1);
    act(() => result.current.setPage(5));
    act(() => result.current.resetPage());
    expect(result.current.page).toBe(1);
  });
});
