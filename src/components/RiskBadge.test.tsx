import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { RiskBadge } from './RiskBadge';

describe('RiskBadge Component', () => {
  it('should render Low Risk badge for score <= 5', () => {
    render(<RiskBadge score={5} />);
    expect(screen.getByText(/Low Risk/i)).toBeInTheDocument();
  });

  it('should render Low-Moderate Risk badge for score 6-8', () => {
    render(<RiskBadge score={7} />);
    expect(screen.getByText(/Low-Moderate Risk/i)).toBeInTheDocument();
  });

  it('should render Moderate-High Risk badge for score 9-11', () => {
    render(<RiskBadge score={10} />);
    expect(screen.getByText(/Moderate-High Risk/i)).toBeInTheDocument();
  });

  it('should render High Risk badge for score > 11', () => {
    render(<RiskBadge score={12} />);
    expect(screen.getByText(/High Risk/i)).toBeInTheDocument();
  });

  it('should render with size prop', () => {
    const { container } = render(<RiskBadge score={7} size="sm" />);
    expect(container.firstChild).toBeInTheDocument();
  });

  it('should render with size="md"', () => {
    const { container } = render(<RiskBadge score={7} size="md" />);
    expect(container.firstChild).toBeInTheDocument();
  });
});

