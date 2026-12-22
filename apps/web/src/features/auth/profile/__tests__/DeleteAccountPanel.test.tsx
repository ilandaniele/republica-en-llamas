import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../../../../lib/api.js';
import { recoveryStatusQuery } from '../../recovery.js';
import { DeleteAccountPanel } from '../DeleteAccountPanel.js';

const apiSend = vi.hoisted(() => vi.fn());
vi.mock('../../../../lib/api.js', async (original) => ({
  ...(await original<typeof import('../../../../lib/api.js')>()),
  apiSend,
}));

const onDeleted = vi.fn(async () => undefined);

function setup(hasPassword: boolean) {
  const client = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } });
  client.setQueryData(recoveryStatusQuery('u1').queryKey, { createdAt: null, hasPassword });
  render(
    <QueryClientProvider client={client}>
      <DeleteAccountPanel userId="u1" email="ana@example.test" onDeleted={onDeleted} />
    </QueryClientProvider>,
  );
}

const open = () => screen.getByRole('button', { name: 'Quiero borrar mi cuenta' });
const confirm = () => screen.getByRole('button', { name: 'Borrar para siempre' });

beforeEach(() => {
  apiSend.mockReset();
  onDeleted.mockClear();
});

describe('DeleteAccountPanel', () => {
  it('deletes only after the password is typed', async () => {
    setup(true);
    fireEvent.click(open());
    expect(confirm()).toBeDisabled();
    fireEvent.change(screen.getByLabelText(/contraseña/), { target: { value: 'mi clave' } });
    apiSend.mockResolvedValue({ ok: true });
    fireEvent.click(confirm());
    expect(apiSend).toHaveBeenCalledWith('account', { proof: 'mi clave' }, 'DELETE');
    await waitFor(() => expect(onDeleted).toHaveBeenCalledOnce());
  });

  it('explains a wrong password and keeps the session', async () => {
    setup(true);
    fireEvent.click(open());
    fireEvent.change(screen.getByLabelText(/contraseña/), { target: { value: 'otra' } });
    apiSend.mockRejectedValue(new ApiError(403, 'Wrong confirmation'));
    fireEvent.click(confirm());
    expect(await screen.findByText('La contraseña no es correcta.')).toBeInTheDocument();
    expect(onDeleted).not.toHaveBeenCalled();
  });

  it('asks a Google account for its email, and cancelling sends nothing', () => {
    setup(false);
    fireEvent.click(open());
    expect(screen.getByLabelText(/ana@example\.test/)).toHaveAttribute('type', 'email');
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(open()).toBeInTheDocument();
    expect(apiSend).not.toHaveBeenCalled();
  });
});
