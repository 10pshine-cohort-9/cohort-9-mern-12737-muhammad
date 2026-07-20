import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ClerkProvider } from '@clerk/clerk-react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import './index.css';
import App from './App.jsx';

// Retrieve publishable key from client-side vite env variables
const CLERK_PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

if (!CLERK_PUBLISHABLE_KEY) {
  console.warn('VITE_CLERK_PUBLISHABLE_KEY is not defined. Ensure client/.env.local contains the valid key.');
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ClerkProvider 
      publishableKey={CLERK_PUBLISHABLE_KEY}
      appearance={{
        variables: {
          colorPrimary: '#285CCC',
          colorBackground: '#ffffff',
          colorInputBackground: '#ffffff',
          colorInputText: '#1A1C21',
          colorTextOnPrimaryBackground: '#ffffff',
          colorText: '#1A1C21',
          colorTextSecondary: '#6B8B90',
          colorBorder: '#E5E7EB',
        },
        elements: {
          card: 'border border-[#E5E7EB] shadow-md rounded-[24px] bg-white',
          socialButtonsBlockButton: 'border border-[#D1D5DB] hover:bg-[#FFF2BD]/20 text-[#1A1C21] transition-all rounded-full',
          socialButtonsIconButton: 'border border-[#D1D5DB] hover:bg-[#FFF2BD]/20 text-[#1A1C21] transition-all rounded-full',
          formButtonPrimary: 'bg-[#285CCC] hover:bg-[#285CCC]/95 text-white font-bold transition-all rounded-full text-sm py-2.5',
          footerActionLink: 'text-[#285CCC] hover:underline font-semibold',
          headerTitle: 'font-display text-xl text-[#1A1C21] font-bold',
          headerSubtitle: 'font-body text-sm text-[#6B8B90]',
          formFieldLabel: 'text-[#1A1C21] font-semibold text-xs',
          formFieldInput: 'border border-[#D1D5DB] rounded-2xl bg-white text-[#1A1C21] focus:border-[#285CCC] focus:ring-[#285CCC] focus:ring-2 outline-none transition-all py-2.5 px-4',
        }
      }}
    >
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </QueryClientProvider>
    </ClerkProvider>
  </StrictMode>
);
