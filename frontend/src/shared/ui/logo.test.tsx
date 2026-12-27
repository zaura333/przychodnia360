import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Logo } from './logo';

describe('Logo', () => {
  it('has one image named after the product', () => {
    render(<Logo />);
    expect(screen.getAllByRole('img', { name: 'Przychodnia360' })).toHaveLength(1);
  });

  it('serves the full mark from the sm breakpoint and the short one below it', () => {
    const { container } = render(<Logo />);
    const source = container.querySelector('source');
    expect(source).toHaveAttribute('media', '(min-width: 40rem)');
    expect(source?.getAttribute('srcset')).not.toBe(screen.getByRole('img').getAttribute('src'));
  });
});
