import React from 'react';

const AuthPage: React.FC = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-islamic-pearl to-faddl-50">
      <div className="card-islamic p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-islamic-primary mb-2">Welcome to Faddl</h1>
          <p className="text-islamic-charcoal">Sign in to continue your journey</p>
        </div>
        
        <div className="space-y-4">
          <div>
            <label className="form-label">Email</label>
            <input type="email" className="form-input" placeholder="Enter your email" />
          </div>
          
          <div>
            <label className="form-label">Password</label>
            <input type="password" className="form-input" placeholder="Enter your password" />
          </div>
          
          <button className="btn-primary w-full">
            Sign In
          </button>
          
          <div className="text-center">
            <span className="text-sm text-islamic-charcoal">
              Don't have an account? 
              <button className="text-islamic-primary font-medium ml-1">Sign up</button>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;