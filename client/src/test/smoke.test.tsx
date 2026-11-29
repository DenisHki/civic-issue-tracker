import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';

function Hello({ name }: { name: string }) {
  return <p>Hello, {name}!</p>;
}

describe('test setup', () => {
  it('renders a component in the fake browser', () => {
    render(<Hello name="Denis" />);
    expect(screen.getByText('Hello, Denis!')).toBeInTheDocument();
  });
});