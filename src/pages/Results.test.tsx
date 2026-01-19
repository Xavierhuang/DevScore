import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import { render } from '@/test/utils';
import Results from './Results';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useParams, useNavigate } from 'react-router-dom';

vi.mock('@/hooks/useAuth');
vi.mock('@/integrations/supabase/client');
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useParams: vi.fn(),
    useNavigate: vi.fn(),
  };
});

const mockNavigate = vi.fn();
const mockMaybeSingle = vi.fn();

describe('Results Page', () => {
  const mockProjectData = {
    id: 'test-project-id',
    name: 'Test Project',
    location: 'Denver, CO',
    asset_type: 'Multifamily',
    total_cost: 50000000,
    total_score: 8,
    pre_construction_score: 3,
    exit_strategy_score: 3,
    developer_score: 2,
    user_id: 'test-user-id',
    created_at: new Date().toISOString()
  };

  beforeEach(() => {
    vi.clearAllMocks();
    (useParams as any).mockReturnValue({ id: 'test-project-id' });
    (useNavigate as any).mockReturnValue(mockNavigate);
    
    // Mock projects query
    const mockProjectsMaybeSingle = vi.fn().mockResolvedValue({
      data: mockProjectData,
      error: null
    });
    
    const mockProjectsEq = vi.fn().mockReturnValue({
      maybeSingle: mockProjectsMaybeSingle
    });
    
    const mockProjectsSelect = vi.fn().mockReturnValue({
      eq: mockProjectsEq
    });

    // Mock documents query
    const mockDocumentsEq = vi.fn().mockResolvedValue({
      data: [],
      error: null
    });
    
    const mockDocumentsSelect = vi.fn().mockReturnValue({
      eq: mockDocumentsEq
    });

    (supabase.from as any) = vi.fn((table: string) => {
      if (table === 'projects') {
        return {
          select: mockProjectsSelect
        };
      } else if (table === 'documents') {
        return {
          select: mockDocumentsSelect
        };
      }
      return {
        select: vi.fn()
      };
    });
  });

  it('should render project results', async () => {
    (useAuth as any).mockReturnValue({
      user: { id: 'test-user-id' },
      profile: { user_type: 'developer' },
      loading: false
    });

    render(<Results />);

    await waitFor(() => {
      // Check for project name or score display (multiple 8s are fine)
      const projectName = screen.queryByText(/Test Project/i);
      const scoreElements = screen.queryAllByText(/8/i);
      const riskScoreTitle = screen.queryByText(/Your Development Risk Score/i);
      
      // Should have project name or at least one score element or title
      expect(projectName || scoreElements.length > 0 || riskScoreTitle).toBeTruthy();
    }, { timeout: 5000 });
  });

  it('should display risk score', async () => {
    (useAuth as any).mockReturnValue({
      user: { id: 'test-user-id' },
      profile: { user_type: 'developer' },
      loading: false
    });

    render(<Results />);

    await waitFor(() => {
      // Check for the main score display (8/15 format)
      const scoreElements = screen.getAllByText(/8/i);
      expect(scoreElements.length).toBeGreaterThan(0);
      expect(screen.getByText(/\/15/i)).toBeInTheDocument();
    }, { timeout: 3000 });
  });

  it('should display score breakdown', async () => {
    (useAuth as any).mockReturnValue({
      user: { id: 'test-user-id' },
      profile: { user_type: 'developer' },
      loading: false
    });

    render(<Results />);

    await waitFor(() => {
      expect(screen.getByText(/Pre-Construction/i)).toBeInTheDocument();
      expect(screen.getByText(/Exit Strategy/i)).toBeInTheDocument();
      expect(screen.getAllByText(/Developer/i).length).toBeGreaterThan(0);
    }, { timeout: 3000 });
  });

  it('should show Share button for project owner', async () => {
    (useAuth as any).mockReturnValue({
      user: { id: 'test-user-id' },
      profile: { user_type: 'developer' },
      loading: false
    });

    render(<Results />);

    await waitFor(() => {
      expect(screen.getByText(/Share/i)).toBeInTheDocument();
    }, { timeout: 3000 });
  });
});

