"use client";

import React, { useState, useEffect } from 'react';
import { DatabaseZap, ArrowRight, Terminal, BarChart3, LogOut, UserPlus, LogIn, Code2, Sparkles, CheckCircle2, AlertTriangle, ShieldAlert, X, Check } from 'lucide-react';
import Link from 'next/link';
import { useAuthStore } from "../store/authStore.js";

export function MarketingHome() {
  const isSignedIn = useAuthStore((state) => state.isSignedIn);
  const logoutUser = useAuthStore((state) => state.logoutUser);

  const [terminalStep, setTerminalStep] = useState(0);
  const [hitlStatus, setHitlStatus] = useState('pending'); // 'pending' | 'approved' | 'rejected'

  const terminalLines = [
    { 
      type: 'input', 
      text: 'list 5 user registered ' 
    },
    { 
      type: 'system', 
      text: '🤖 queryDB parsing schema via Grok LLM architecture...' 
    },
    { 
      type: 'code', 
      text: 'SELECT id, name, email FROM users ORDER BY registered_at DESC LIMIT 5;' 
    },
    { 
      type: 'success', 
      text: '⚡ Query executed successfully via Grok. Returning 5 rows.' 
    },
    { 
      type: 'input', 
      text: 'delete user with id 74849494994948388' 
    },
    { 
      type: 'system', 
      text: '🤖 Grok isolated destructive intent. Enforcing Human-in-the-Loop verification...' 
    },
    { 
      type: 'code', 
      text: "DELETE FROM users WHERE id = '74849494994948388';" 
    },
    { 
      type: 'warning', 
      text: '⚠️ Staging Operation: Execution requires manual authorization.' 
    },
    ...(hitlStatus === 'approved' ? [
      { type: 'success', text: '✅ Mutation authorized. Row deleted successfully.' }
    ] : hitlStatus === 'rejected' ? [
      { type: 'danger', text: '❌ Mutation discarded by developer override.' }
    ] : []),
    { 
      type: 'input', 
      text: 'Drop table production_deployments' 
    },
    { 
      type: 'danger', 
      text: '🛑 Request Discarded: Drop commands on core architectural components are hard-restricted.' 
    },
    { 
      type: 'input', 
      text: 'Fetch all operational metrics logs' 
    },
    { 
      type: 'system', 
      text: '🤖 Large payload detected. Injecting safety evaluation guards...' 
    },
    { 
      type: 'code', 
      text: 'SELECT * FROM metrics_logs LIMIT 200; -- Crash protection applied' 
    },
    { 
      type: 'success', 
      text: '⚡ Streaming safe window chunk. 200 rows loaded without browser memory load.' 
    }
  ];

  useEffect(() => {
    if (terminalStep === 8 && hitlStatus === 'pending') {
      return;
    }

    const interval = setInterval(() => {
      setTerminalStep((prev) => {
        const next = prev + 1;
        if (next > terminalLines.length) {
          setHitlStatus('pending');
          return 0;
        }
        return next;
      });
    }, 3200);

    return () => clearInterval(interval);
  }, [terminalStep, hitlStatus, terminalLines.length]);

  const features = [
    {
      icon: <Terminal size={22} className="text-indigo-400 group-hover:scale-110 transition-transform" />,
      title: "Grok-Powered Full CRUD",
      description: "Ask questions or describe updates in plain text. Grok builds highly optimized read queries or precision mutation structures instantly.",
      badge: "Grok Core"
    },
    {
      icon: <DatabaseZap size={22} className="text-emerald-400 group-hover:scale-110 transition-transform" />,
      title: "Human-in-the-Loop Security",
      description: "Zero blind background execution. Modifying records generates an isolated staging blueprint requiring explicit developer confirmation.",
      badge: "HITL Shield"
    },
    {
      icon: <BarChart3 size={22} className="text-amber-400 group-hover:scale-110 transition-transform" />,
      title: "Crash Protection Engine",
      description: "Destructive table drops are immediately discarded. Huge analytical inquiries automatically inject safe window limits to keep pipelines fast.",
      badge: "Memory Guard"
    }
  ];

  return (
    <div className="min-h-screen w-full bg-zinc-950 text-zinc-50 flex flex-col justify-between selection:bg-indigo-500/30 overflow-x-hidden relative">
      
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f0f15_1px,transparent_1px),linear-gradient(to_bottom,#0f0f15_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-indigo-500/10 blur-[120px] rounded-full pointer-events-none" />

      <header className="max-w-6xl w-full mx-auto px-6 h-20 flex items-center justify-between border-b border-zinc-900/60 bg-zinc-950/70 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-3 group">
          <div className="p-2.5 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl text-white shadow-lg">
            <DatabaseZap size={18} />
          </div>
          <span className="font-extrabold text-base tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-zinc-400">QueryDB</span>
        </div>

        <div className="flex items-center gap-4">
          {isSignedIn ? (
            <>
              <Link 
                href="/dashboard" 
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-indigo-600/20 active:scale-[0.98] transition-all"
              >
                Launch Console
              </Link>
              <button 
                onClick={logoutUser}
                className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800/80 text-zinc-400 hover:text-zinc-200 text-xs font-bold rounded-xl transition-all flex items-center gap-2"
              >
                <LogOut size={13} />
                <span>Sign Out</span>
              </button>
            </>
          ) : (
            <>
              <Link 
                href="/auth?mode=signin" 
                className="px-4 py-2 text-zinc-400 hover:text-zinc-100 text-xs font-bold transition-all flex items-center gap-1.5"
              >
                <LogIn size={13} />
                <span>Sign In</span>
              </Link>
              <Link 
                href="/auth?mode=signup" 
                className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-bold rounded-xl hover:border-zinc-700/80 transition-all flex items-center gap-2"
              >
                <UserPlus size={13} className="text-indigo-400" />
                <span>Sign Up</span>
              </Link>
            </>
          )}
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-20 md:py-32 space-y-36 relative z-10">
        
        <div className="text-center max-w-4xl mx-auto space-y-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/10 text-xs text-indigo-300 font-medium">
            <Sparkles size={12} className="text-indigo-400 animate-pulse" />
            <span>Developer Preview • Grok-Engine Operational</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-black tracking-tight leading-[1.1] text-transparent bg-clip-text bg-gradient-to-b from-white via-zinc-200 to-zinc-500">
            Query, write, and mutate data <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-amber-400 via-indigo-400 to-purple-400">
              with absolute safe boundaries.
            </span>
          </h1>
          
          <p className="text-sm md:text-lg text-zinc-400 max-w-2xl mx-auto leading-relaxed">
            A secure plain-English data layer engine. Run reads, writes, and updates wrapped in automated crash protections and strict human verification checkpoints.
          </p>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            {isSignedIn ? (
              <Link 
                href="/dashboard" 
                className="w-full sm:w-auto px-6 py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs rounded-xl shadow-xl shadow-indigo-600/20 transition-all flex items-center justify-center gap-2 group"
              >
                Go to Workspace Console
                <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
              </Link>
            ) : (
              <Link 
                href="/auth?mode=signup" 
                className="w-full sm:w-auto px-6 py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs rounded-xl shadow-xl shadow-indigo-600/20 transition-all flex items-center justify-center gap-2 group"
              >
                Get Started for Free
                <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
              </Link>
            )}
            <a 
              href="#features" 
              className="w-full sm:w-auto px-6 py-3.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 text-zinc-300 font-bold text-xs rounded-xl transition-all text-center"
            >
              Explore Security Layers
            </a>
          </div>
        </div>

        <div className="max-w-4xl mx-auto border border-zinc-800 bg-zinc-900/20 p-2.5 rounded-2xl shadow-2xl shadow-black/80 backdrop-blur-sm relative group">
          <div className="border border-zinc-800/80 bg-zinc-950 rounded-xl overflow-hidden shadow-inner flex flex-col font-mono text-xs text-zinc-400">
            
            <div className="bg-zinc-900/60 border-b border-zinc-900 px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-rose-500/60" />
                <div className="w-2.5 h-2.5 rounded-full bg-amber-500/60" />
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/60" />
                <span className="text-[10px] text-zinc-500 ml-2 font-bold uppercase tracking-wider">Pipeline Security Terminal</span>
              </div>
              <div className="flex items-center gap-1.5 text-[10px] text-zinc-600 bg-zinc-950 px-2 py-0.5 rounded border border-zinc-900">
                <Code2 size={10} />
                <span>Grok-core-Runtime</span>
              </div>
            </div>

            <div className="p-5 space-y-4 min-h-[340px] bg-gradient-to-b from-zinc-950 to-zinc-950/40 max-h-[480px] overflow-y-auto">
              {terminalLines.map((line, idx) => {
                if (idx >= terminalStep) return null;
                return (
                  <div key={idx} className="space-y-1.5 animate-fade-in">
                    {line.type === 'input' && (
                      <div className="flex items-start gap-2 text-zinc-200 pt-1">
                        <span className="text-indigo-500 font-extrabold select-none">&gt;</span>
                        <span className="font-sans font-medium text-sm text-zinc-100">{line.text}</span>
                      </div>
                    )}
                    {line.type === 'system' && (
                      <div className="text-zinc-500 pl-4 text-[11px] italic">{line.text}</div>
                    )}
                    {line.type === 'code' && (
                      <div className="bg-zinc-900/40 border border-zinc-900 rounded-lg p-3 mx-4 text-indigo-300 font-mono text-[11px] leading-relaxed break-all shadow-inner">
                        {line.text}
                      </div>
                    )}
                    {line.type === 'success' && (
                      <div className="flex items-center gap-2 text-emerald-400/90 pl-4 text-[11px] font-bold">
                        <CheckCircle2 size={12} />
                        <span>{line.text}</span>
                      </div>
                    )}
                    {line.type === 'warning' && (
                      <div className="bg-amber-950/20 border border-amber-900/40 rounded-lg p-3 mx-4 text-amber-300/90 font-sans text-[11px] flex flex-col gap-3 shadow-sm">
                        <div className="flex items-center gap-2">
                          <AlertTriangle size={13} className="text-amber-400 shrink-0" />
                          <span>{line.text}</span>
                        </div>
                        
                        {/* Interactive Buttons */}
                        {hitlStatus === 'pending' && (
                          <div className="flex items-center gap-2 pt-1 pl-5">
                            <button
                              onClick={() => {
                                setHitlStatus('approved');
                                setTerminalStep((prev) => prev + 1);
                              }}
                              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-md flex items-center gap-1 transition-colors font-sans text-[10px]"
                            >
                              <Check size={11} />
                              Approve & Execute
                            </button>
                            <button
                              onClick={() => {
                                setHitlStatus('rejected');
                                setTerminalStep((prev) => prev + 1);
                              }}
                              className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 font-bold rounded-md flex items-center gap-1 transition-colors font-sans text-[10px]"
                            >
                              <X size={11} />
                              Reject Request
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                    {line.type === 'danger' && (
                      <div className="bg-rose-950/30 border border-rose-900/30 rounded-lg p-3 mx-4 text-rose-300/90 font-sans text-[11px] flex items-center gap-2 shadow-sm font-medium">
                        <ShieldAlert size={13} className="text-rose-400 shrink-0" />
                        <span>{line.text}</span>
                      </div>
                    )}
                  </div>
                );
              })}
              {terminalStep === 0 && (
                <div className="text-zinc-600 text-center py-16 italic text-[11px]">
                  Awaiting operational prompt sequence input stream...
                </div>
              )}
            </div>
          </div>
        </div>

        <div id="features" className="space-y-16 pt-16 border-t border-zinc-900/80">
          <div className="text-center max-w-xl mx-auto space-y-3">
            <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white">Production guardrails, built natively.</h2>
            <p className="text-xs md:text-sm text-zinc-400 leading-relaxed">
              QueryDB couples Grok's schema intelligence with absolute structural rulesets so you can read and write with complete confidence.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {features.map((feat, index) => (
              <div key={index} className="group p-6 border border-zinc-900 bg-zinc-900/10 hover:bg-zinc-900/30 rounded-xl space-y-5 hover:border-zinc-800 transition-all duration-300 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-indigo-500/20 to-transparent transform -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                <div className="flex justify-between items-start">
                  <div className="p-2.5 bg-zinc-900 border border-zinc-800/80 rounded-xl shadow-inner text-zinc-400 group-hover:text-white transition-colors">
                    {feat.icon}
                  </div>
                  <span className="text-[9px] font-mono font-bold tracking-wider text-zinc-500 border border-zinc-800/60 bg-zinc-950 px-2 py-0.5 rounded uppercase">
                    {feat.badge}
                  </span>
                </div>
                <div className="space-y-2">
                  <h3 className="text-sm font-bold text-zinc-100 group-hover:text-indigo-400 transition-colors">{feat.title}</h3>
                  <p className="text-xs text-zinc-400 leading-relaxed">{feat.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

      </main>

      <footer className="border-t border-zinc-900/80 bg-zinc-950/60 py-8 text-center text-xs font-mono text-zinc-600 tracking-wide">
        <p>© 2026 QueryDB Systems. Open-Source Isolated Distributed Client Architecture.</p>
      </footer>

    </div>
  );
}