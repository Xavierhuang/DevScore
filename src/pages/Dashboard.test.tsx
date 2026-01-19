import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Dashboard from './Dashboard';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';

vi.mock('@/hooks/useAuth');
vi.mock('@/integrations/supabase/client');
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => vi.fn(),
  };
});

describe('Dashboard Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render developer dashboard for developer user', async () => {
    (useAuth as any).mockReturnValue({
      user: { id: 'dev-user-id' },
      profile: { user_type: 'developer' },
      loading: false
    });

    (supabase.from as any) = vi.fn().mockReturnValue({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          order: vi.fn().mockResolvedValue({
            data: [
              {
                id: '1',
                name: 'Test Project',
                location: 'Denver, CO',
                asset_type: 'Multifamily',
                total_cost: 50000000,
                total_score: 8,
                created_at: new Date().toISOString()
              }
            ],
            error: null
          })
        })
      })
    });

    render(
      <BrowserRouter>
        <Dashboard />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/My Projects/i)).toBeInTheDocument();
    });
  });

  it('should render investor dashboard for investor user', async () => {
    (useAuth as any).mockReturnValue({
      user: { id: 'investor-user-id' },
      profile: { user_type: 'investor' },
      loading: false
    });

    (supabase.from as any) = vi.fn().mockReturnValue({
      select: vi.fn().mockReturnValue({
        order: vi.fn().mockResolvedValue({
          data: [],
          error: null
        })
      })
    });

    render(
      <BrowserRouter>
        <Dashboard />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/Deal Pipeline/i)).toBeInTheDocument();
    });
  });

  it('should show filters for investor', async () => {
    (useAuth as any).mockReturnValue({
      user: { id: 'investor-user-id' },
      profile: { user_type: 'investor' },
      loading: false
    });

    (supabase.from as any) = vi.fn().mockReturnValue({
      select: vi.fn().mockReturnValue({
        order: vi.fn().mockResolvedValue({
          data: [],
          error: null
        })
      })
    });

    render(
      <BrowserRouter>
        <Dashboard />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/Location/i)).toBeInTheDocument();
      expect(screen.getByText(/Size/i)).toBeInTheDocument();
    });
  });

  it('should show New Assessment button for developer', async () => {
    (useAuth as any).mockReturnValue({
      user: { id: 'dev-user-id' },
      profile: { user_type: 'developer' },
      loading: false
    });

    (supabase.from as any) = vi.fn().mockReturnValue({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          order: vi.fn().mockResolvedValue({
            data: [],
            error: null
          })
        })
      })
    });

    render(
      <BrowserRouter>
        <Dashboard />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/New Assessment/i)).toBeInTheDocument();
    });
  });
});

