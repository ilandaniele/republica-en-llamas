import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../../../../lib/api.js';
import { recoveryStatusQuery } from '../../recovery.js';
import { RecoveryCodePanel } from '../RecoveryCodePanel.js';

const apiSend = vi.hoisted(() => vi.fn());
vi.mock('../../../../lib/api.js', async (original) => ({
  ...(await original<typeof import('../../../../lib/api.js')>()),
  apiSend,
}));

const password = () => screen.getByLabelText<HTMLInputElement>(/contraseña/);
const generate = () => screen.getByRole('button', { name: 'Generar código' });

beforeEach(() => {
  apiSend.mockReset();
  const client = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity, retry: false } } });
  client.setQueryData(recoveryStatusQuery('u1').queryKey, { createdAt: null, hasPassword: true });
  render(
    <QueryClientProvider client={client}>
      <RecoveryCodePanel userId="u1" />
    </QueryClientProvider>,
  );
});

describe('RecoveryCodePanel', () => {
  it('sends the password, shows the code and forgets what was typed', async () => {
    expect(generate()).toBeDisabled();
    fireEvent.change(password(), { target: { value: 'mi clave' } });
    apiSend.mockResolvedValue({ code: 'REC-AAAA' });
    fireEvent.click(generate());
    expect(await screen.findByText('REC-AAAA')).toBeInTheDocument();
    expect(apiSend).toHaveBeenCalledWith('recovery-code', { proof: 'mi clave' });
    expect(password().value).toBe('');
  });

  it('says when the password is wrong', async () => {
    fireEvent.change(password(), { target: { value: 'otra' } });
    apiSend.mockRejectedValue(new ApiError(403, 'Wrong confirmation'));
    fireEvent.click(generate());
    expect(await screen.findByText('La contraseña no es correcta.')).toBeInTheDocument();
    expect(password()).toBeInvalid();
  });
});
