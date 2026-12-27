import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { describe, expect, it } from 'vitest';
import { OLD_PLAY_PATH } from '../../lib/paths.js';
import { OldAddressRedirect } from '../OldAddressRedirect.js';

function Address() {
  const { pathname, search } = useLocation();
  return <output>{pathname + search}</output>;
}

describe('OldAddressRedirect', () => {
  it.each([
    ['/conquista', '/jugar'],
    ['/conquista/online?code=ABCDEFGH23', '/jugar/online?code=ABCDEFGH23'],
  ])('sends %s to %s', (from, to) => {
    render(
      <MemoryRouter initialEntries={[from]}>
        <Routes>
          <Route path={`${OLD_PLAY_PATH}/*`} element={<OldAddressRedirect />} />
          <Route path="*" element={<Address />} />
        </Routes>
      </MemoryRouter>,
    );
    expect(screen.getByRole('status')).toHaveTextContent(to);
  });
});
