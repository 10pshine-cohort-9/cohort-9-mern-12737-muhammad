import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { SignedIn, SignedOut, RedirectToSignIn } from '@clerk/clerk-react';
import { Toaster } from 'sonner';

import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import LandingPage from './pages/LandingPage';
import DashboardPage from './pages/DashboardPage';
import NoteEditorPage from './pages/NoteEditorPage';
import SignInPage from './pages/SignInPage';
import SignUpPage from './pages/SignUpPage';

import useSocketSync from './hooks/useSocketSync';

// ProtectedRoute component using Clerk's session guard
const ProtectedRoute = ({ children }) => {
  return (
    <>
      <SignedIn>{children}</SignedIn>
      <SignedOut>
        <RedirectToSignIn signInForceRedirectUrl="/dashboard" />
      </SignedOut>
    </>
  );
};

function App() {
  const location = useLocation();
  const isDashboardOrEditor = location.pathname.startsWith('/dashboard') || location.pathname.startsWith('/notes');

  // Establish global real-time synchronization
  useSocketSync();

  return (
    <div className="flex flex-col min-h-screen bg-background font-body antialiased text-foreground">
      {/* Navigation */}
      {!isDashboardOrEditor && <Navbar />}
      
      {/* Route Router Container */}
      <main className="flex flex-col flex-1">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          
          <Route path="/sign-in/*" element={<SignInPage />} />
          <Route path="/sign-up/*" element={<SignUpPage />} />
          
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/notes/:id" 
            element={
              <ProtectedRoute>
                <NoteEditorPage />
              </ProtectedRoute>
            } 
          />
          
          {/* Fallback to homepage */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {/* Global Toast Alert Engine */}
      <Toaster 
        position="bottom-right" 
        toastOptions={{
          className: 'font-body text-sm border-zinc-200 bg-white text-foreground shadow-lg',
        }} 
      />

      {/* Footer */}
      {!isDashboardOrEditor && <Footer />}
    </div>
  );
}

export default App;
