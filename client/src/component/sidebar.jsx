
"use client";

import React, { useState, useEffect } from 'react';
import { Database, MessageSquare, Settings, DatabaseZap, Plus, X, Loader2, Check } from 'lucide-react';
import Link from 'next/link';
import { useAuthStore } from '../store/authStore';

export function Sidebar({ 
  isOpen, 
  onClose, 
  connections = [], 
  activeDbId, 
  onSelectDb,
  currentSessionId,
  onSelectSession
}) {
  const [sessions, setSessions] = useState([]);
  const [isLoadingSessions, setIsLoadingSessions] = useState(false);
  const [sessionError, setSessionError] = useState(null);

  // Form State for creating a new chat session
  const [isCreatingSession, setIsCreatingSession] = useState(false);
  const [newSessionTitle, setNewSessionTitle] = useState('');
  const [isSubmittingNewSession, setIsSubmittingNewSession] = useState(false);
  const userInfo = useAuthStore((state) => state.userInfo);
  
  const userId = userInfo.id;

  const fetchQueryHistory = async () => {
    try {
      setIsLoadingSessions(true);
      setSessionError(null);
      
      const response = await fetch(`${process.env.NEXT_PUBLIC_URL}/api/session/${userId}`);
      if (!response.ok) {
        throw new Error(`Failed to load history metrics: ${response.status}`);
      }

      const payload = await response.json();
      console.log("Fetched active sessions context array:", payload);
      
      if (payload.success || payload.status === 'SUCCESS') {
        const rawHistory = payload;
        setSessions(Array.isArray(rawHistory) ? rawHistory : []);
      } else {
        throw new Error(payload.message || 'Mismatched schema response context.');
      }
    } catch (err) {
      console.error("Error reading conversation sessions streams:", err);
      setSessionError(err.message);
    } finally {
      setIsLoadingSessions(false);
    }
  };

  const handleCreateSession = async (e) => {
    e.preventDefault();
    if (!newSessionTitle.trim() || isSubmittingNewSession) return;

    if (!activeDbId) {
      alert("Please select a Connected DB context before initializing a new query session.");
      return;
    }

    try {
      setIsSubmittingNewSession(true);
      
      const response = await fetch(`${process.env.NEXT_PUBLIC_URL}/api/chat/init`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: userId,
          dbId: activeDbId,
          title: newSessionTitle.trim()
        })
      });

      const payload = await response.json();

      if (response.ok) {
        setNewSessionTitle('');
        setIsCreatingSession(false);
      
        const targetNewId = payload.data?.threadId;
        if (targetNewId && onSelectSession) {
          onSelectSession(targetNewId);
        }
      } else {
        alert(payload.message || "Failed initializing dialogue session profile pipelines.");
      }
    } catch (err) {
      console.error("Session initialization pipeline error:", err);
      alert("Network exception encountered while establishing chat session context container.");
    } finally {
      setIsSubmittingNewSession(false);
    }
  };

  useEffect(() => {
    fetchQueryHistory();
  }, []);

  return (
    <>
      {isOpen && (
        <div 
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden transition-opacity duration-300" 
        />
      )}

      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 border-r border-zinc-800 bg-zinc-900 flex flex-col justify-between h-full shrink-0
        transition-transform duration-300 ease-in-out
        md:relative md:translate-x-0 md:bg-zinc-900/40
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        
        <div className="p-4 border-b border-zinc-800 flex items-center justify-between bg-zinc-950/20">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-indigo-600 rounded-lg text-white shadow-md shadow-indigo-600/10">
              <DatabaseZap size={18} />
            </div>
            <div>
              <h1 className="font-semibold text-sm leading-none text-zinc-100 tracking-tight">QueryDB</h1>
              <span className="text-[10px] text-zinc-500 font-semibold font-mono mt-0.5 block">1v-alpha</span>
            </div>
          </div>

          <button 
            onClick={onClose}
            className="p-1 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 rounded md:hidden transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-6">
          
          <div>
            <div className="flex items-center justify-between px-2 mb-2">
              <span className="text-[10px] font-bold text-zinc-500 tracking-wider uppercase">Connected DBs</span>
              <Link 
                href="/connection" 
                onClick={onClose}
                className="p-1 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100 rounded border border-transparent hover:border-zinc-800 bg-zinc-950/30 transition-all"
              >
                <Plus size={12} />
              </Link>
            </div>
            
            <div className="space-y-0.5">
              {connections.length === 0 ? (
                <p className="text-[11px] text-zinc-600 italic px-2 py-1 font-mono">No indexed sources.</p>
              ) : (
                connections.map((db) => {
                  const targetDbId = db._id || db.id;
                  const isDbActive = activeDbId === targetDbId;
                  
                  return (
                    <button 
                      key={targetDbId} 
                      onClick={() => {
                        if (onSelectDb) onSelectDb(targetDbId);
                      }}
                      className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all group ${
                        isDbActive 
                          ? 'bg-indigo-600/10 border border-indigo-500/20 text-zinc-100 font-semibold shadow-sm shadow-indigo-600/5' 
                          : 'border border-transparent text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Database 
                          size={14} 
                          className={`shrink-0 transition-colors ${isDbActive ? 'text-indigo-400' : 'text-zinc-500 group-hover:text-zinc-400'}`} 
                        />
                        <span className="truncate">{db.dbName}</span>
                      </div>
                      <span className={`text-[9px] uppercase font-bold px-1.5 py-0.5 rounded font-mono border transition-all ${
                        isDbActive 
                          ? 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400' 
                          : 'bg-zinc-950 border-zinc-800/80 text-zinc-500'
                      }`}>
                        {db.dbType}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between px-2 mb-2">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-zinc-500 tracking-wider uppercase">Query History</span>
                {isLoadingSessions && <Loader2 size={10} className="animate-spin text-indigo-400" />}
              </div>
              
              <button 
                onClick={() => setIsCreatingSession(!isCreatingSession)}
                className={`p-1 rounded border border-transparent transition-all ${
                  isCreatingSession 
                    ? 'bg-rose-500/10 text-rose-400 border-rose-500/20 hover:bg-rose-500/20' 
                    : 'bg-zinc-950/30 text-zinc-400 border-zinc-800/80 hover:text-zinc-100 hover:bg-zinc-800'
                }`}
                title="Initialize New Session"
              >
                {isCreatingSession ? <X size={12} /> : <Plus size={12} />}
              </button>
            </div>

            {isCreatingSession && (
              <form onSubmit={handleCreateSession} className="mb-3 px-1 animate-in fade-in slide-in-from-top-1 duration-200">
                <div className="flex items-center gap-1.5 bg-zinc-950/60 border border-zinc-800 rounded-lg p-1">
                  <input 
                    type="text"
                    required
                    disabled={isSubmittingNewSession}
                    value={newSessionTitle}
                    onChange={(e) => setNewSessionTitle(e.target.value)}
                    placeholder="Enter chat title..."
                    className="flex-1 bg-transparent text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none pl-1.5 py-1 font-medium disabled:opacity-50"
                  />
                  <button
                    type="submit"
                    disabled={!newSessionTitle.trim() || isSubmittingNewSession}
                    className="p-1 bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-800 text-white disabled:text-zinc-600 rounded transition-colors shrink-0"
                  >
                    {isSubmittingNewSession ? (
                      <Loader2 size={11} className="animate-spin" />
                    ) : (
                      <Check size={11} />
                    )}
                  </button>
                </div>
                {!activeDbId && (
                  <p className="text-[9px] text-amber-500/90 mt-1 font-medium px-0.5">
                    ⚠️ Select a database above first
                  </p>
                )}
              </form>
            )}
            
            <div className="space-y-0.5">
              {sessionError && (
                <p className="text-[10px] text-rose-500/80 font-mono px-2 leading-tight">Error fetching threads.</p>
              )}

              {!sessionError && sessions.length === 0 && !isLoadingSessions ? (
                <p className="text-[11px] text-zinc-600 italic px-2 py-1 font-mono">No execution sessions.</p>
              ) : (
                sessions.map((session) => {
                  const targetSessionId = session.threadId ;
                  const isSessionActive = currentSessionId === targetSessionId;
                  
                  return (
                    <button 
                      key={session._id || targetSessionId} 
                      onClick={() => {
                        if (onSelectSession) onSelectSession(targetSessionId);
                        onClose(); 
                      }}
                      className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium text-left transition-all group ${
                        isSessionActive 
                          ? 'bg-zinc-800/80 border border-zinc-700 text-zinc-100 font-semibold' 
                          : 'border border-transparent text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40'
                      }`}
                    >
                      <MessageSquare 
                        size={14} 
                        className={`shrink-0 transition-colors ${isSessionActive ? 'text-indigo-400' : 'text-zinc-600 group-hover:text-zinc-400'}`} 
                      />
                      <span className="truncate">
                        {session.title || `Session ${String(targetSessionId).substring(0, 6)}`}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>

        </div>

        <div className="p-3 border-t border-zinc-800/80 bg-zinc-950/40">
          <button className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-medium text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60 transition-colors border border-transparent hover:border-zinc-800">
            <Settings size={14} className="text-zinc-500" />
            <span>API Keys & Settings</span>
          </button>
        </div>

      </aside>
    </>
  );
}