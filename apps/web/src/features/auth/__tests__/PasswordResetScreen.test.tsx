import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
const resetPassword = vi.hoisted(() => vi.fn());
vi.mock('../../../lib/auth.js', () => ({ authClient: { resetPassword } }));
const apiSend = vi.hoisted(() => vi.fn());
vi.mock('../../../lib/api.js', async (original) => ({
  ...(await original<typeof import('../../../lib/api.js')>()),
  apiSend,
}));
import PasswordResetScreen from '../PasswordResetScreen.js';

beforeEach(() => {
  vi.clearAllMocks();
});
afterEach(cleanup);

function CurrentSearch() {
  return <span data-testid="search">{useLocation().search}</span>;
}

function mount(url = '/reset-password?token=reset-token') {
  render(
    <MemoryRouter initialEntries={[url]}>
      <PasswordResetScreen />
      <CurrentSearch />
    </MemoryRouter>,
  );
}
function fill(password = 'a-unique-password', confirmation = password, submit = 'Actualizar contraseña') {
  fireEvent.change(screen.getByLabelText('Nueva contraseña'), { target: { value: password } });
  fireEvent.change(screen.getByLabelText('Confirmar contraseña'), { target: { value: confirmation } });
  fireEvent.submit(screen.getByRole('button', { name: submit }).closest('form')!);
}

describe('password recovery boundary', () => {
  it('offers the recovery code form when there is no reset token', () => {
    mount('/reset-password?error=INVALID_TOKEN');
    expect(screen.getByLabelText('Código de recuperación')).toBeInTheDocument();
    expect(resetPassword).not.toHaveBeenCalled();
  });

  it('changes the password with the email and recovery code', async () => {
    apiSend.mockResolvedValue({ ok: true });
    mount('/reset-password');
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'rocio@example.test' } });
    fireEvent.change(screen.getByLabelText('Código de recuperación'), { target: { value: 'REC-AAAA' } });
    fill('a-unique-password', 'a-unique-password', 'Cambiar contraseña');
    expect(await screen.findByRole('status')).toHaveTextContent('Contraseña actualizada');
    expect(apiSend).toHaveBeenCalledWith('recover-password', {
      email: 'rocio@example.test',
      code: 'REC-AAAA',
      password: 'a-unique-password',
    });
  });

  it('shows the server reason when the recovery code is wrong', async () => {
    const { ApiError } = await import('../../../lib/api.js');
    apiSend.mockRejectedValue(new ApiError(400, 'Mail o código de recuperación incorrectos'));
    mount('/reset-password');
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'rocio@example.test' } });
    fireEvent.change(screen.getByLabelText('Código de recuperación'), { target: { value: 'REC-AAAA' } });
    fill('a-unique-password', 'a-unique-password', 'Cambiar contraseña');
    expect(await screen.findByRole('alert')).toHaveTextContent('incorrectos');
  });

  it('removes the reset token from the URL so analytics never sees it', () => {
    mount('/reset-password?token=reset-token&lang=es');
    expect(screen.getByTestId('search').textContent).toBe('?lang=es');
    expect(screen.getByLabelText('Nueva contraseña')).toBeInTheDocument();
  });

  it('requires matching strong passwords before sending anything', () => {
    mount();
    fill('short');
    expect(screen.getByRole('alert')).toHaveTextContent('12 y 128');
    fill('a-unique-password', 'another-password');
    expect(screen.getByRole('alert')).toHaveTextContent('no coinciden');
    expect(resetPassword).not.toHaveBeenCalled();
  });

  it('sends the new password with the link token', async () => {
    resetPassword.mockResolvedValue({ error: null });
    mount();
    fill();
    expect(await screen.findByRole('status')).toHaveTextContent('Contraseña actualizada');
    expect(resetPassword).toHaveBeenCalledWith({ newPassword: 'a-unique-password', token: 'reset-token' });
    expect(screen.queryByLabelText('Nueva contraseña')).toBeNull();
  });

  it('hides backend details when the token expires', async () => {
    resetPassword.mockResolvedValue({ error: { message: 'private token detail' } });
    mount();
    fill();
    expect(await screen.findByRole('alert')).toHaveTextContent('Pedí un enlace nuevo');
    expect(document.body).not.toHaveTextContent('private token detail');
  });

  it('blocks duplicate submission while the update is pending', async () => {
    let finish: (value: { error: null }) => void = () => {};
    resetPassword.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          finish = resolve;
        }),
    );
    mount();
    fill();
    const button = screen.getByRole('button', { name: 'Actualizando...' });
    expect(button).toBeDisabled();
    fireEvent.submit(button.closest('form')!);
    expect(resetPassword).toHaveBeenCalledOnce();
    await act(async () => finish({ error: null }));
  });
});
