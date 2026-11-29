import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { Navbar } from './Navbar';

// fake login state, logout function and toast
const { authState, logoutMock, showToastMock } = vi.hoisted(() => ({
  authState: { user: null as null | { role: string } },
  logoutMock: vi.fn(),
  showToastMock: vi.fn(),
}));

vi.mock('../context/auth-context', () => ({
  useAuth: () => ({ user: authState.user, logout: logoutMock }),
}));

vi.mock('../context/toast-context', () => ({
  useToast: () => ({ showToast: showToastMock }),
}));

function renderNavbar(path = '/') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Navbar />
    </MemoryRouter>,
  );
}

describe('Navbar', () => {
  beforeEach(() => {
    authState.user = null;
    logoutMock.mockReset();
    showToastMock.mockReset();
  });

  it('shows the public links and login buttons to a visitor', () => {
    renderNavbar();
    expect(screen.getByRole('link', { name: 'Home' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Issues' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Log in' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Register' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Report Issue' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Log out' })).not.toBeInTheDocument();
  });

  it('shows the report link, the role and log out to a resident', () => {
    authState.user = { role: 'resident' };
    renderNavbar();
    expect(screen.getByRole('link', { name: 'Report Issue' })).toBeInTheDocument();
    expect(screen.getByText('resident')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Log out' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Log in' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Register' })).not.toBeInTheDocument();
  });

  it('shows the moderator badge in the moderator colour', () => {
    authState.user = { role: 'moderator' };
    renderNavbar();
    expect(screen.getByText('moderator')).toHaveClass('bg-amber-100');
  });

  it('logs out and shows a message', async () => {
    authState.user = { role: 'resident' };
    renderNavbar();
    await userEvent.setup().click(screen.getByRole('button', { name: 'Log out' }));
    expect(logoutMock).toHaveBeenCalledTimes(1);
    expect(showToastMock).toHaveBeenCalledWith('Logged out');
  });

  it('highlights the link of the current page only', () => {
    renderNavbar('/issues');
    expect(screen.getByRole('link', { name: 'Issues' })).toHaveClass('bg-blue-50');
    expect(screen.getByRole('link', { name: 'Home' })).not.toHaveClass('bg-blue-50');
  });

  it('switches the language between English and Finnish', async () => {
    renderNavbar();
    const user = userEvent.setup();

    await user.click(screen.getByRole('button', { name: 'EN' }));
    expect(await screen.findByRole('link', { name: 'Etusivu' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'FI' })).toBeInTheDocument();
  });
});
