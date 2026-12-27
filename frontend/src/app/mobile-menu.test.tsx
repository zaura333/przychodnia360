import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { NAVIGATION } from '@/app/navigation';
import { createTestRouter } from '@/app/router';
import { renderApp } from '@/shared/test/render';

async function openMenu() {
  const user = userEvent.setup();
  renderApp(createTestRouter(['/pacjent/wizyty']), 'PATIENT');
  const toggle = await screen.findByRole('button', { name: 'Otwórz menu' });
  expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await user.click(toggle);
  return { user, toggle, panel: screen.getByRole('dialog', { name: 'Menu' }) };
}

describe('menu mobilne', () => {
  it('pokazuje pozycje roli i wylogowanie', async () => {
    const { toggle, panel } = await openMenu();
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    const links = within(panel).getAllByRole('link');
    expect(links.map((l) => l.textContent)).toEqual(NAVIGATION.PATIENT.map((i) => i.label));
    expect(within(panel).getByRole('button', { name: 'Wyloguj' })).toBeVisible();
  });

  it('zamyka się przyciskiem', async () => {
    const { user, toggle, panel } = await openMenu();
    await user.click(within(panel).getByRole('button', { name: 'Zamknij menu' }));
    expect(screen.queryByRole('dialog', { name: 'Menu' })).not.toBeInTheDocument();
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });

  it.each(['Usługi', 'Moje wizyty'])('zamyka się po wybraniu pozycji "%s"', async (label) => {
    const { user, panel } = await openMenu();
    await user.click(within(panel).getByRole('link', { name: label }));
    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: 'Menu' })).not.toBeInTheDocument();
    });
  });
});
