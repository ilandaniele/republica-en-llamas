import { fireEvent, render, screen } from '@testing-library/react';
import { LazyMotion, domAnimation } from 'framer-motion';
import { expect, it, vi } from 'vitest';
import { Modal } from '../../../components/Modal.js';
import { useConfirmStep } from '../useConfirmStep.js';

const closeWindow = vi.fn();

function DeleteButton() {
  const { confirming, trigger, cancel, toggle, close } = useConfirmStep();
  return confirming ? (
    <button ref={cancel} onClick={close}>
      Cancelar
    </button>
  ) : (
    <button ref={trigger} onClick={toggle}>
      Borrar
    </button>
  );
}

it('goes back with Escape and leaves the window around it open', () => {
  render(
    <LazyMotion features={domAnimation}>
      <Modal aria-label="Tus partidas" onEscape={closeWindow}>
        <DeleteButton />
      </Modal>
    </LazyMotion>,
  );
  fireEvent.click(screen.getByText('Borrar'));
  fireEvent.keyDown(screen.getByText('Cancelar'), { key: 'Escape' });
  expect(screen.getByText('Borrar')).toBeInTheDocument();
  expect(closeWindow).not.toHaveBeenCalled();
  fireEvent.keyDown(screen.getByText('Borrar'), { key: 'Escape' });
  expect(closeWindow).toHaveBeenCalledOnce();
});
