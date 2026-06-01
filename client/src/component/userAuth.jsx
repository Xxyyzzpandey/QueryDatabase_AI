"use client";

import React, { useState } from 'react';
import { Shield, Mail, Lock, User, ArrowRight, Loader2, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { useAuthStore } from "../store/authStore.js"; 
import { useRouter } from 'next/navigation';    

export function AuthPages() {
  const router = useRouter();
  const loginUser = useAuthStore((state) => state.loginUser); 

  const [authMode, setAuthMode] = useState('signin');
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  // UI state tracking handlers
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [authError, setAuthError] = useState(null);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (authError) setAuthError(null);
  };

  const switchAuthMode = (mode) => {
    setAuthMode(mode);
    setAuthError(null);
    setFormData({ name: '', email: '', password: '', confirmPassword: '' });
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setAuthError(null);

    if (authMode === 'signup' && formData.password !== formData.confirmPassword) {
      setAuthError("Passwords do not match. Please verify secret tokens.");
      setIsLoading(false);
      return;
    }

    try {
      const endpoint = authMode === 'signin' ? '/api/signin' : '/api/signup';
      const payload = authMode === 'signin' 
        ? { email: formData.email, password: formData.password }
        : { name: formData.name, email: formData.email, password: formData.password };

      const response = await fetch(`${process.env.NEXT_PUBLIC_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Authentication lifecycle transaction dropped.');
      }
      loginUser(data.user);

      router.push('/');
      
    } catch (err) {
      setAuthError(err.message || 'Network gateway routing timeout encountered.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-zinc-950 flex flex-col justify-center items-center p-4 selection:bg-indigo-500/30 selection:text-indigo-200">
      
      <div className="w-full max-w-md bg-zinc-900/40 border border-zinc-900 rounded-2xl p-6 md:p-8 backdrop-blur-md shadow-2xl shadow-black/40">
        
        <div className="flex flex-col items-center mb-8 text-center">
          <div className="p-3 bg-indigo-600/10 border border-indigo-500/20 rounded-xl mb-3 text-indigo-500 shadow-inner">
            <Shield size={24} className="animate-pulse" />
          </div>
          <h2 className="text-xl font-bold tracking-tight text-zinc-100 font-mono">
            {authMode === 'signin' ? 'User Sign In' : 'User Sign Up'}
          </h2>
          <p className="text-xs text-zinc-500 mt-1 max-w-[240px]">
            {authMode === 'signin' 
              ? 'Provide verification credentials to Sign In.' 
              : 'Provide credentials to Sign Up'
            }
          </p>
        </div>

        {authError && (
          <div className="mb-5 p-3 bg-rose-950/20 border border-rose-500/20 rounded-xl flex items-start gap-2.5 text-rose-400 text-xs">
            <AlertCircle size={15} className="shrink-0 mt-0.5" />
            <div className="font-mono leading-normal">{authError}</div>
          </div>
        )}

        <form onSubmit={handleAuthSubmit} className="space-y-4">
          
          {authMode === 'signup' && (
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 font-mono">Name</label>
              <div className="relative flex items-center">
                <User size={14} className="absolute left-3.5 text-zinc-500 select-none pointer-events-none" />
                <input
                  required
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="user Name"
                  className="w-full bg-zinc-950 border border-zinc-800 focus:border-indigo-500/80 rounded-xl pl-10 pr-4 py-2.5 text-xs text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-indigo-500/30 transition-all font-medium"
                />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 font-mono">
              Email
            </label>
            <div className="relative flex items-center">
              <Mail size={14} className="absolute left-3.5 text-zinc-500 select-none pointer-events-none" />
              <input
                required
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="user@gmail.com"
                className="w-full bg-zinc-950 border border-zinc-800 focus:border-indigo-500/80 rounded-xl pl-10 pr-4 py-2.5 text-xs text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-indigo-500/30 transition-all font-medium"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 font-mono">Password</label>
              {authMode === 'signin' && (
                <button type="button" className="text-[10px] text-zinc-500 hover:text-indigo-400 font-medium transition-colors">
                  Reset Track?
                </button>
              )}
            </div>
            <div className="relative flex items-center">
              <Lock size={14} className="absolute left-3.5 text-zinc-500 select-none pointer-events-none" />
              <input
                required
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                placeholder="••••••••••••"
                className="w-full bg-zinc-950 border border-zinc-800 focus:border-indigo-500/80 rounded-xl pl-10 pr-10 py-2.5 text-xs text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-indigo-500/30 transition-all font-mono"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 p-1 text-zinc-500 hover:text-zinc-300 rounded transition-colors"
              >
                {showPassword ? <EyeOff size={13} /> : <Eye size={13} />}
              </button>
            </div>
          </div>

          {/* Secondary Secret Token Safeguard Column Block: Confirm Password */}
          {authMode === 'signup' && (
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 font-mono">Confirm Password</label>
              <div className="relative flex items-center">
                <Lock size={14} className="absolute left-3.5 text-zinc-500 select-none pointer-events-none" />
                <input
                  required
                  type={showPassword ? "text" : "password"}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  placeholder="••••••••••••"
                  className="w-full bg-zinc-950 border border-zinc-800 focus:border-indigo-500/80 rounded-xl pl-10 pr-4 py-2.5 text-xs text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-indigo-500/30 transition-all font-mono"
                />
              </div>
            </div>
          )}

          {/* Action Dispatch Gateway Button Channel */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full mt-2 py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold text-xs rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/10 active:scale-[0.99] transition-all"
          >
            {isLoading ? (
              <>
                <Loader2 size={14} className="animate-spin text-white" />
                <span>please wait...</span>
              </>
            ) : (
              <>
                <span>{authMode === 'signin' ? 'sign in' : 'sign up'}</span>
                <ArrowRight size={13} />
              </>
            )}
          </button>
        </form>

        {/* Separation Rule Graphic Object Component */}
        <div className="relative my-6 select-none">
          <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-zinc-900"></div></div>
          <div className="relative flex justify-center text-[10px] uppercase font-bold tracking-widest"><span className="bg-zinc-950 px-3 text-zinc-600">User Auth</span></div>
        </div>

        {/* View Transition Control Desk Interface Channel Footer */}
        <div className="text-center text-xs text-zinc-400">
          {authMode === 'signin' ? (
            <p>
              New to platform ?{' '}
              <button 
                type="button" 
                onClick={() => switchAuthMode('signup')}
                className="text-indigo-400 hover:text-indigo-300 font-semibold underline underline-offset-4 decoration-indigo-500/40 hover:decoration-indigo-400 transition-all"
              >
                sign Up
              </button>
            </p>
          ) : (
            <p>
              existing user ?{' '}
              <button 
                type="button" 
                onClick={() => switchAuthMode('signin')}
                className="text-indigo-400 hover:text-indigo-300 font-semibold underline underline-offset-4 decoration-indigo-500/40 hover:decoration-indigo-400 transition-all"
              >
                Sign In 
              </button>
            </p>
          )}
        </div>

      </div>

      {/* Aesthetic Cyber Security Footer Tagline info block line */}
      <div className="mt-6 flex items-center gap-1 text-[10px] font-mono text-zinc-600 tracking-wider select-none uppercase">
        <span>Secure User Auth Status:</span>
        <span className="text-emerald-500 animate-pulse font-bold">Encrypted Running</span>
      </div>
    </div>
  );
}