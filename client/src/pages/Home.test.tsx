import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Home } from './Home';

// fake API and fake logged-in user
const { getMock, authState } = vi.hoisted(() => ({
  getMock: vi.fn(),
  authState: { user: null as null | { role: string } },
}));

vi.mock('../lib/api', () => ({ api: { get: getMock } }));
vi.mock('../context/auth-context', () => ({
  useAuth: () => ({ user: authState.user }),
}));

const STATS = { total: 12, reported: 3, in_progress: 4, resolved: 5 };

const ISSUES = [
  {
    _id: '1',
    title: 'Deep pothole on Main St',
    description: 'Near the school',
    category: 'pothole',
    status: 'reported',
    municipality: 'Helsinki',
    upvoteCount: 2,
  },
  {
    _id: '2',
    title: 'Streetlight out',
    description: 'Dark corner',
    category: 'streetlight',
    status: 'in_progress',
    municipality: 'Lahti',
    upvoteCount: 7,
  },
  {
    _id: '3',
    title: 'Overflowing bins',
    description: 'Park entrance',
    category: 'waste',
    status: 'resolved',
    municipality: 'Tampere',
    upvoteCount: 1,
  },
  {
    _id: '4',
    title: 'Graffiti on wall',
    description: 'Library',
    category: 'graffiti',
    status: 'reported',
    municipality: 'Oulu',
    upvoteCount: 0,
  },
];

function answerWith(issues: unknown[]) {
  getMock.mockImplementation((url: string) => {
    if (url === '/stats') return Promise.resolve({ data: { stats: STATS } });
    if (url === '/issues') return Promise.resolve({ data: { issues } });
    return Promise.reject(new Error(`unexpected request: ${url}`));
  });
}

function renderHome() {
  return render(
    <MemoryRouter>
      <Home />
    </MemoryRouter>,
  );
}

describe('Home page', () => {
  beforeEach(() => {
    getMock.mockReset();
    authState.user = null;
  });

  it('shows the headline', async () => {
    answerWith(ISSUES);
    renderHome();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Report it\. Track it\./);
    await screen.findByText('12'); // wait until the data has arrived
  });

  it('asks a visitor to log in or register, but not a logged-in user', async () => {
    answerWith(ISSUES);
    const { unmount } = renderHome();
    expect(screen.getByText('Log in or register to report an issue.')).toBeInTheDocument();
    await screen.findByText('12');
    unmount();

    authState.user = { role: 'resident' };
    renderHome();
    await screen.findByText('12');
    expect(screen.queryByText('Log in or register to report an issue.')).not.toBeInTheDocument();
  });

  it('shows dashes until the numbers arrive, then the live numbers', async () => {
    answerWith(ISSUES);
    renderHome();
    expect(screen.getAllByText('–')).toHaveLength(4);

    expect(await screen.findByText('12')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText('4')).toBeInTheDocument();
    expect(screen.getByText('5')).toBeInTheDocument();
    expect(screen.queryByText('–')).not.toBeInTheDocument();
  });

  it('shows only the three latest reports, each linking to its page', async () => {
    answerWith(ISSUES);
    renderHome();

    const first = await screen.findByRole('link', { name: /Deep pothole on Main St/ });
    expect(first).toHaveAttribute('href', '/issues/1');
    expect(screen.getByRole('link', { name: /Streetlight out/ })).toHaveAttribute(
      'href',
      '/issues/2',
    );
    expect(screen.getByRole('link', { name: /Overflowing bins/ })).toHaveAttribute(
      'href',
      '/issues/3',
    );
    expect(screen.queryByText('Graffiti on wall')).not.toBeInTheDocument();
  });

  it('shows a friendly message when there are no reports', async () => {
    answerWith([]);
    renderHome();
    expect(await screen.findByText('No reports yet.')).toBeInTheDocument();
  });

  it('keeps working when the server cannot be reached', async () => {
    getMock.mockRejectedValue(new Error('network down'));
    renderHome();

    await waitFor(() => expect(getMock).toHaveBeenCalledTimes(2));
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    expect(screen.getAllByText('–')).toHaveLength(4);
    expect(screen.getByText('No reports yet.')).toBeInTheDocument();
  });
});
