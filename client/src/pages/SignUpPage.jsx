import React from 'react';
import { SignUp } from '@clerk/clerk-react';

const SignUpPage = () => {
  return (
    <div className="flex-1 flex items-center justify-center min-h-[80vh] bg-background py-12 px-6">
      <div className="w-full max-w-md flex flex-col items-center">
        <div className="mb-8 text-center">
          <span className="font-body text-xs font-bold text-[#6B8B90] tracking-wider uppercase">Noteful Secure Register</span>
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-[#1A1C21] mt-2">Create Account</h2>
        </div>
        <SignUp 
          signInUrl="/sign-in" 
          forceRedirectUrl="/dashboard"
        />
      </div>
    </div>
  );
};

export default SignUpPage;
