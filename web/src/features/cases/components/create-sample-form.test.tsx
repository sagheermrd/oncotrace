
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import {
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query';

import { CreateSampleForm } from './create-sample-form';

const { postMock } = vi.hoisted(() => ({
  postMock: vi.fn(),
}));

vi.mock('@/lib/api/client', () => ({
  apiClient: {
    POST: postMock,
  },
}));

function renderForm() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <CreateSampleForm caseId="case-001" />
    </QueryClientProvider>,
  );
}

describe('CreateSampleForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the sample registration fields', () => {
    renderForm();

    expect(
      screen.getByLabelText(/external sample id/i),
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText(/sample type/i),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('button', { name: /register sample/i }),
    ).toBeInTheDocument();
  });

  it('rejects whitespace-only values', () => {
    renderForm();

    fireEvent.change(screen.getByLabelText(/external sample id/i), {
      target: { value: '   ' },
    });

    fireEvent.change(screen.getByLabelText(/sample type/i), {
      target: { value: '   ' },
    });

    fireEvent.click(
      screen.getByRole('button', { name: /register sample/i }),
    );

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Both fields are required.',
    );

    expect(postMock).not.toHaveBeenCalled();
  });

  it('submits trimmed sample values', async () => {
    postMock.mockResolvedValue({
      data: { id: 'sample-001' },
      error: undefined,
      response: { status: 201 },
    });

    renderForm();

    fireEvent.change(screen.getByLabelText(/external sample id/i), {
      target: { value: '  OT-TEST-001  ' },
    });

    fireEvent.change(screen.getByLabelText(/sample type/i), {
      target: { value: '  Tumor  ' },
    });

    fireEvent.click(
      screen.getByRole('button', { name: /register sample/i }),
    );

    await waitFor(() => {
      expect(postMock).toHaveBeenCalledWith(
        '/api/v1/cases/{caseId}/samples',
        {
          params: {
            path: { caseId: 'case-001' },
          },
          body: {
            externalId: 'OT-TEST-001',
            sampleType: 'Tumor',
          },
        },
      );
    });
  });

  it('clears the form after successful creation', async () => {
    postMock.mockResolvedValue({
      data: { id: 'sample-002' },
      error: undefined,
      response: { status: 201 },
    });

    renderForm();

    const externalIdInput = screen.getByLabelText(
      /external sample id/i,
    );

    const sampleTypeInput = screen.getByLabelText(
      /sample type/i,
    );

    fireEvent.change(externalIdInput, {
      target: { value: 'OT-TEST-002' },
    });

    fireEvent.change(sampleTypeInput, {
      target: { value: 'Normal' },
    });

    fireEvent.click(
      screen.getByRole('button', { name: /register sample/i }),
    );

    await waitFor(() => {
      expect(externalIdInput).toHaveValue('');
      expect(sampleTypeInput).toHaveValue('');
    });
  });

  it('disables submission while the mutation is pending', async () => {
    let resolveRequest!: (value: unknown) => void;

    postMock.mockReturnValue(
      new Promise((resolve) => {
        resolveRequest = resolve;
      }),
    );

    renderForm();

    fireEvent.change(screen.getByLabelText(/external sample id/i), {
      target: { value: 'OT-TEST-003' },
    });

    fireEvent.change(screen.getByLabelText(/sample type/i), {
      target: { value: 'Tumor' },
    });

    fireEvent.click(
      screen.getByRole('button', { name: /register sample/i }),
    );

    expect(
      await screen.findByRole('button', { name: /registering/i }),
    ).toBeDisabled();

    resolveRequest({
      data: { id: 'sample-003' },
      error: undefined,
      response: { status: 201 },
    });
  });

  it('displays a duplicate sample error', async () => {
    postMock.mockResolvedValue({
      data: undefined,
      error: { message: 'Conflict' },
      response: { status: 409 },
    });

    renderForm();

    fireEvent.change(screen.getByLabelText(/external sample id/i), {
      target: { value: 'OT-TEST-001' },
    });

    fireEvent.change(screen.getByLabelText(/sample type/i), {
      target: { value: 'Tumor' },
    });

    fireEvent.click(
      screen.getByRole('button', { name: /register sample/i }),
    );

    expect(
      await screen.findByRole('alert'),
    ).toHaveTextContent(/already exist in this case/i);
  });
});
