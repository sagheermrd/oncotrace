import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { CasesList } from './cases-list';
import { useCases } from '@/features/cases/api/use-cases';

vi.mock('@/features/cases/api/use-cases', () => ({
  useCases: vi.fn(),
}));

const mockCasesResponse = {
  items: [
    {
      id: 'case-001',
      name: 'BRCA Research Cohort',
      description: 'Breast cancer genomic research',
      externalReference: 'STUDY-BRCA-01',
      status: 'ACTIVE' as const,
      createdAt: '2026-12-04T10:00:00.000Z',
      updatedAt: '2026-12-04T10:00:00.000Z',
    },
    {
      id: 'case-002',
      name: 'Lung Research Set',
      description: 'Lung cancer genomic research',
      externalReference: null,
      status: 'ARCHIVED' as const,
      createdAt: '2026-12-03T10:00:00.000Z',
      updatedAt: '2026-12-03T10:00:00.000Z',
    },
  ],
  pageInfo: {
    limit: 20,
    hasNextPage: true,
    nextCursor: 'cursor-page-2',
  },
};

const mockedUseCases = vi.mocked(useCases);

describe('CasesList', () => {
  beforeEach(() => {
    mockedUseCases.mockReturnValue({
      data: mockCasesResponse,
      isPending: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
      isFetching: false,
      isPlaceholderData: false,
    } as unknown as ReturnType<typeof useCases>);
  });

  it('renders cases returned by the API hook', () => {
    render(<CasesList />);

    expect(
      screen.getByRole('heading', { name: 'BRCA Research Cohort' }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('heading', { name: 'Lung Research Set' }),
    ).toBeInTheDocument();
  });

  it('filters cases by name and description', () => {
    render(<CasesList />);

    fireEvent.change(
      screen.getByRole('searchbox', {
        name: 'Search research cases',
      }),
      {
        target: { value: 'lung cancer' },
      },
    );

    expect(
      screen.getByRole('heading', { name: 'Lung Research Set' }),
    ).toBeInTheDocument();

    expect(
      screen.queryByRole('heading', {
        name: 'BRCA Research Cohort',
      }),
    ).not.toBeInTheDocument();
  });

  it('requests the next page when Next is clicked', () => {
    render(<CasesList />);

    fireEvent.click(screen.getByRole('button', { name: /next/i }));

    expect(mockedUseCases).toHaveBeenLastCalledWith({
      limit: 20,
      cursor: 'cursor-page-2',
    });
  });

  it('shows an empty search result when nothing matches', () => {
    render(<CasesList />);

    fireEvent.change(
      screen.getByRole('searchbox', {
        name: 'Search research cases',
      }),
      {
        target: { value: 'no-such-case' },
      },
    );

    expect(
      screen.getByRole('heading', {
        name: 'No matching research cases',
      }),
    ).toBeInTheDocument();
  });
});