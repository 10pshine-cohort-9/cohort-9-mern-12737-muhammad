import React from 'react';
import { SignIn } from '@clerk/clerk-react';

const SignInPage = () => {
  return (
    <div className="flex-1 flex items-center justify-center min-h-[80vh] bg-background py-12 px-6">
      <div className="w-full max-w-md flex flex-col items-center">
        <div className="mb-8 text-center">
          <span className="font-body text-xs font-bold text-[#6B8B90] tracking-wider uppercase">Noteful Secure Access</span>
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-[#1A1C21] mt-2">Welcome Back</h2>
        </div>
        <SignIn 
          signUpUrl="/sign-up" 
          forceRedirectUrl="/dashboard"
        />
      </div>
    </div>
  );
};

export default SignInPage;
