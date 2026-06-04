import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Input } from '../../../src/components/Input';

describe('Input Component', () => {
  it('should render input with label', () => {
    render(<Input label="Email" name="email" />);
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
  });

  it('should handle value changes', () => {
    const handleChange = vi.fn();
    render(<Input name="email" onChange={handleChange} />);
    
    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: 'test@example.com' } });
    
    expect(handleChange).toHaveBeenCalled();
  });

  it('should show error message', () => {
    render(<Input name="email" error="Invalid email" />);
    expect(screen.getByText('Invalid email')).toBeInTheDocument();
  });

  it('should be disabled', () => {
    render(<Input name="email" disabled />);
    expect(screen.getByRole('textbox')).toBeDisabled();
  });

  it('should render different types', () => {
    const { rerender } = render(<Input name="email" type="email" />);
    expect(screen.getByRole('textbox')).toHaveAttribute('type', 'email');

    rerender(<Input name="password" type="password" />);
    // Password inputs don't have 'textbox' role, use element query instead
    expect(document.querySelector('input[type="password"]')).toBeInTheDocument();
  });
});
