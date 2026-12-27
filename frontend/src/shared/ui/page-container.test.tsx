import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PageContainer } from './page-container';

describe('PageContainer', () => {
  it('renders the main landmark with the default width', () => {
    render(<PageContainer>treść</PageContainer>);
    expect(screen.getByRole('main')).toHaveClass('max-w-4xl', 'p-4');
  });

  it.each([
    ['narrow', 'max-w-2xl'],
    ['wide', 'max-w-7xl'],
  ] as const)('variant %s uses %s and keeps extra classes', (width, expected) => {
    render(
      <PageContainer width={width} className="flex flex-col">
        treść
      </PageContainer>,
    );
    expect(screen.getByRole('main')).toHaveClass(expected, 'flex', 'flex-col');
  });
});
