import { expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Meter } from '../variables/Meter.js';

it('announces the same rounded number it shows', () => {
  render(<Meter label="Inflación" icon="banknote" color="gold" value={50.120615137008436} />);
  expect(screen.getByRole('progressbar', { name: 'Inflación' })).toHaveAttribute('aria-valuenow', '50');
  expect(screen.getByText('50')).toBeInTheDocument();
});
