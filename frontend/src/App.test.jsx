import { render, screen } from '@testing-library/react';
import App from './App';

test('renders crowdfunding dao header', () => {
  render(<App />);
  const headerElement = screen.getByText(/Crowdfunding DAO/i);
  expect(headerElement).toBeInTheDocument();
});

test('renders join dao section', () => {
  render(<App />);
  const joinSection = screen.getByText(/Join the DAO/i);
  expect(joinSection).toBeInTheDocument();
});