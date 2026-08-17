import React from 'react';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';

// Mock Clerk auth wrappers
jest.mock('@clerk/clerk-react', () => ({
  SignedIn: ({ children }) => <div>{children}</div>,
  SignedOut: ({ children }) => <div>{children}</div>,
  UserButton: () => <button>UserProfile</button>,
}));

describe('Navbar Component', () => {
  it('renders brand name and logo link correctly', () => {
    render(
      <BrowserRouter>
        <Navbar />
      </BrowserRouter>
    );

    // Verify Brand Logo Title is rendered
    expect(screen.getByText('Noteful')).toBeInTheDocument();
  });

  it('renders features and pricing links', () => {
    render(
      <BrowserRouter>
        <Navbar />
      </BrowserRouter>
    );

    expect(screen.getAllByText('Features')[0]).toBeInTheDocument();
    expect(screen.getAllByText('Pricing')[0]).toBeInTheDocument();
  });
});
