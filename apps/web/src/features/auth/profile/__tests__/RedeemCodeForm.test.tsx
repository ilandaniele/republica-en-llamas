import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { RedeemCodeForm } from '../RedeemCodeForm.js';

afterEach(cleanup);

function fill(code: string) {
  fireEvent.change(screen.getByRole('textbox', { name: 'Código de canje' }), { target: { value: code } });
  fireEvent.click(screen.getByRole('button', { name: 'Canjear' }));
}

describe('RedeemCodeForm', () => {
  it('sends the typed code and confirms the unlock', async () => {
    const onRedeem = vi.fn(async () => null);
    render(<RedeemCodeForm onRedeem={onRedeem} />);
    fill('RLL-ABCD-EFGH-JKLM');
    expect(await screen.findByText(/Ya tenés el contenido/)).toBeInTheDocument();
    expect(onRedeem).toHaveBeenCalledWith('RLL-ABCD-EFGH-JKLM');
  });

  it('shows the server error', async () => {
    render(<RedeemCodeForm onRedeem={async () => 'Código inválido'} />);
    fill('nope');
    expect(await screen.findByText('Código inválido')).toBeInTheDocument();
  });
});
