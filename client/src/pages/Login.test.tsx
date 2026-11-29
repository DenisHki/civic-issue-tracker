import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import i18n from '../i18n';
import { Login } from './Login';

// fake versions of the login function and the toast
const { loginMock, showToastMock } = vi.hoisted(() => ({
  loginMock: vi.fn(),
  showToastMock: vi.fn(),
}));

vi.mock('../context/auth-context', () => ({
  useAuth: () => ({ login: loginMock }),
}));

vi.mock('../context/toast-context', () => ({
  useToast: () => ({ showToast: showToastMock }),
}));

function renderLogin() {
  return render(
    <MemoryRouter initialEntries={['/login']}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<p>Home page</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

async function fillAndSubmit(email: string, password: string) {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText('Email'), email);
  await user.type(screen.getByLabelText('Password'), password);
  await user.click(screen.getByRole('button', { name: 'Log in' }));
}

describe('Login page', () => {
  beforeEach(() => {
    loginMock.mockReset();
    showToastMock.mockReset();
  });

  it('shows the form with a title, two fields and a button', () => {
    renderLogin();
    expect(screen.getByRole('heading', { name: 'Log in' })).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Log in' })).toBeInTheDocument();
  });

  it('sends the typed email and password to the login function', async () => {
    loginMock.mockResolvedValue(undefined);
    renderLogin();
    await fillAndSubmit('user2@gmail.com', 'secret123');
    expect(loginMock).toHaveBeenCalledWith('user2@gmail.com', 'secret123');
  });

  it('shows a message and goes to the home page after a successful login', async () => {
    loginMock.mockResolvedValue(undefined);
    renderLogin();
    await fillAndSubmit('user2@gmail.com', 'secret123');
    expect(showToastMock).toHaveBeenCalledWith('Logged in');
    expect(await screen.findByText('Home page')).toBeInTheDocument();
  });

  it('shows an error and stays on the page when the login fails', async () => {
    loginMock.mockRejectedValue(new Error('wrong password'));
    renderLogin();
    await fillAndSubmit('user2@gmail.com', 'wrong');
    expect(await screen.findByText('Invalid email or password')).toBeInTheDocument();
    expect(showToastMock).not.toHaveBeenCalled();
    expect(screen.getByRole('heading', { name: 'Log in' })).toBeInTheDocument();
  });

  it('is available in Finnish', async () => {
    await i18n.changeLanguage('fi');
    renderLogin();
    expect(screen.getByLabelText('Sähköposti')).toBeInTheDocument();
    expect(screen.getByLabelText('Salasana')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Kirjaudu sisään' })).toBeInTheDocument();
  });
});
