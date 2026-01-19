import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import { render } from '@/test/utils';
import Analytics from './Analytics';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate } from 'react-router-dom';

vi.mock('@/hooks/useAuth');
vi.mock('@/integrations/supabase/client');
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: vi.fn(),
  };
});

const mockNavigate = vi.fn();
const mockSelect = vi.fn();

describe('Analytics Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (useNavigate as any).mockReturnValue(mockNavigate);
    
    const mockOrder = vi.fn().mockResolvedValue({
      data: [],
      error: null
    });
    
    mockSelect.mockReturnValue({
      order: mockOrder
    });
    
    (supabase.from as any) = vi.fn().mockReturnValue({
      select: mockSelect
    });
  });

  it('should render analytics page for investor', async () => {
    (useAuth as any).mockReturnValue({
      user: { id: 'investor-user-id' },
      profile: { user_type: 'investor' },
      loading: false
    });

    const mockOrder = vi.fn().mockResolvedValue({
      data: [
        {
          id: '1',
          name: 'Project 1',
          asset_type: 'Multifamily',
          location: 'Denver, CO',
          total_score: 8,
          created_at: new Date().toISOString()
        }
      ],
      error: null
    });
    
    mockSelect.mockReturnValue({
      order: mockOrder
    });

    render(<Analytics />);

    await waitFor(() => {
      expect(screen.getByText(/Portfolio Analytics/i)).toBeInTheDocument();
    }, { timeout: 5000 });
  });

  it('should redirect non-investor users', () => {
    (useAuth as any).mockReturnValue({
      user: { id: 'dev-user-id' },
      profile: { user_type: 'developer' },
      loading: false
    });

    render(<Analytics />);
    
    expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
  });

  it('should display risk distribution chart', async () => {
    (useAuth as any).mockReturnValue({
      user: { id: 'investor-user-id' },
      profile: { user_type: 'investor' },
      loading: false
    });

    const mockOrder = vi.fn().mockResolvedValue({
      data: [],
      error: null
    });
    
    mockSelect.mockReturnValue({
      order: mockOrder
    });

    render(<Analytics />);

    await waitFor(() => {
      expect(screen.getByText(/Risk Distribution/i)).toBeInTheDocument();
    }, { timeout: 5000 });
  });

  it('should display asset type distribution', async () => {
    (useAuth as any).mockReturnValue({
      user: { id: 'investor-user-id' },
      profile: { user_type: 'investor' },
      loading: false
    });

    const mockOrder = vi.fn().mockResolvedValue({
      data: [],
      error: null
    });
    
    mockSelect.mockReturnValue({
      order: mockOrder
    });

    render(<Analytics />);

    await waitFor(() => {
      expect(screen.getByText(/By Asset Type/i)).toBeInTheDocument();
    }, { timeout: 5000 });
  });

  it('should display geography distribution', async () => {
    (useAuth as any).mockReturnValue({
      user: { id: 'investor-user-id' },
      profile: { user_type: 'investor' },
      loading: false
    });

    const mockOrder = vi.fn().mockResolvedValue({
      data: [],
      error: null
    });
    
    mockSelect.mockReturnValue({
      order: mockOrder
    });

    render(<Analytics />);

    await waitFor(() => {
      expect(screen.getByText(/By Geography/i)).toBeInTheDocument();
    }, { timeout: 5000 });
  });
});

