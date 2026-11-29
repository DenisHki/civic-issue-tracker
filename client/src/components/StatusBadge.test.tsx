import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import i18n from '../i18n';
import { StatusBadge } from './StatusBadge';

describe('StatusBadge', () => {
  it('shows the translated label', async () => {
    render(<StatusBadge status="in_progress" />);
    expect(await screen.findByText('In progress')).toBeInTheDocument();
  });

  it('shows the Finnish label when the language is Finnish', async () => {
    await i18n.changeLanguage('fi');
    render(<StatusBadge status="reported" />);
    expect(await screen.findByText('Ilmoitettu')).toBeInTheDocument();
  });

  it('uses green for a resolved report', async () => {
    render(<StatusBadge status="resolved" />);
    expect(await screen.findByText('Resolved')).toHaveClass('bg-green-100');
  });

  it('uses a neutral style for an unknown status', async () => {
    render(<StatusBadge status="weird" />);
    expect(await screen.findByText('issueDetail.status.weird')).toHaveClass('bg-slate-100');
  });
});
