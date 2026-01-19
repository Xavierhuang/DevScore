import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { ScoreProgress } from './ScoreProgress';

describe('ScoreProgress Component', () => {
  it('should render score progress bar', () => {
    const { container } = render(<ScoreProgress score={8} />);
    const progressBar = container.querySelector('.score-bar-moderate');
    expect(progressBar).toBeInTheDocument();
  });

  it('should calculate correct percentage', () => {
    const { container } = render(<ScoreProgress score={8} />);
    const progressBar = container.querySelector('.score-bar-moderate') as HTMLElement;
    expect(progressBar?.style.width).toBe('53.333333333333336%');
  });

  it('should render with size prop', () => {
    const { container } = render(<ScoreProgress score={8} size="sm" />);
    const progressBar = container.querySelector('.h-2');
    expect(progressBar).toBeInTheDocument();
  });

  it('should handle minimum score', () => {
    const { container } = render(<ScoreProgress score={3} />);
    const progressBar = container.querySelector('.score-bar-low');
    expect(progressBar).toBeInTheDocument();
  });

  it('should handle maximum score', () => {
    const { container } = render(<ScoreProgress score={15} />);
    const progressBar = container.querySelector('.score-bar-critical');
    expect(progressBar).toBeInTheDocument();
    const progressBarElement = progressBar as HTMLElement;
    expect(progressBarElement?.style.width).toBe('100%');
  });

  it('should show labels when showLabels is true', () => {
    const { container } = render(<ScoreProgress score={8} showLabels={true} />);
    expect(container.textContent).toContain('Low Risk');
    expect(container.textContent).toContain('High Risk');
  });
});

