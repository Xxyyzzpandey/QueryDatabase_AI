'use client'

import React, { useState, useEffect } from 'react';
import { Sidebar } from "../../src/component/sidebar";
import { ChatInterface } from "../../src/component/chatInterface";
import { SchemaExplorer } from '../../src/component/schemaExplorer';
import { Cpu, Menu, Loader2, DatabaseZap, Plus } from "lucide-react";
import Link from 'next/link';
import { useAuthStore } from '@/src/store/authStore';

export default function Dashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  // Core State Trackers
  const [connectedDbs, setConnectedDbs] = useState([]);
  const [activeDb, setActiveDb] = useState(null);
  const [currentthreadId, setCurrentthreadId] = useState('qz0rnHC');
  const [sessionHistory, setSessionHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [globalError, setGlobalError] = useState(null);
  const userInfo = useAuthStore((state) => state.userInfo);
  const userId = userInfo.id;

  useEffect(() => {
    async function fetchUserDatabases() {
      try {
        setIsLoading(true);
        console.log("[Dashboard] Fetching database connection registries...");
        const response = await fetch(`${process.env.NEXT_PUBLIC_URL}/api/db/list/${userId}`);

        if (!response.ok) throw new Error('Could not pull your database registry nodes.');
        const data = await response.json();
        
        const dbs = (data.data || []).map(db => ({
          ...db,
          id: db.id
        }));
        console.log(dbs)
        setConnectedDbs(dbs);
        
        if (dbs.length > 0) {
          setActiveDb(dbs[0]);
        }
      } catch (err) {
        setGlobalError(err.message);
      } finally {
        setIsLoading(false);
      }
    }

    fetchUserDatabases();
  }, [userId]);

useEffect(() => {
  if (!currentthreadId || !activeDb) return;

  async function fetchSessionData() {
    try {
      console.log(`[Dashboard] Syncing message line matrix logs for thread: [${currentthreadId}]`);
      const response = await fetch(`${process.env.NEXT_PUBLIC_URL}/api/session/chat/${currentthreadId}`);
      
      if (!response.ok) throw new Error('Failed loading active dialogue streaming records.');
      const data = await response.json();
      
      console.log("🔍 RAW API RESPONSE RECEIVED:", data);

      const extractedMessages = data.data || data.history || (Array.isArray(data) ? data : []);
      
      console.log("📊 EXTRACTED MESSAGES SENT TO CHAT INTERFACE STATE:", extractedMessages);
      setSessionHistory(extractedMessages);

    } catch (err) {
      console.error("Session sync overlay exception:", err);
    }
  }

  fetchSessionData();
}, [currentthreadId, activeDb?._id, activeDb?.id]); 

  const handleSelectDatabase = (dbId) => {
    console.log("[Dashboard] Navigation requested for ID element target:", dbId);
    
    const target = connectedDbs.find(d => d._id === dbId || d.id === dbId); 
    
    if (target) {
      console.log("[Dashboard] Changing active connection focus state to:", target.dbName);
      setActiveDb(target);
      setGlobalError(null); 
    } else {
      console.warn("[Dashboard] Could not find matching database reference in state array.");
    }
  };

  if (isLoading) {
    return (
      <div className="h-screen w-screen bg-zinc-950 flex flex-col items-center justify-center gap-3">
        <Loader2 className="animate-spin text-indigo-500" size={28} />
        <p className="text-xs text-zinc-400 font-medium font-mono">Syncing execution context channels...</p>
      </div>
    );
  }

  if (connectedDbs.length === 0) {
    return (
      <div className="h-screen w-screen bg-zinc-950 flex flex-col items-center justify-center p-6 text-center select-none">
        <div className="absolute top-0 left-1/4 right-1/4 h-[1px] bg-gradient-to-r from-transparent via-indigo-500 to-transparent opacity-40" />
        <div className="max-w-md space-y-6">
          <div className="p-4 bg-zinc-900/50 border border-zinc-800 rounded-2xl max-w-fit mx-auto shadow-xl text-zinc-400">
            <DatabaseZap size={32} className="text-indigo-400 drop-shadow-[0_0_10px_rgba(99,102,241,0.3)]" />
          </div>
          <div className="space-y-2">
            <h1 className="text-xl font-bold text-zinc-100 tracking-tight">No Active Databases Found</h1>
            <p className="text-xs text-zinc-400 leading-relaxed max-w-sm mx-auto">
              Before passing queries to the queryDB layers, you need to connect an active database schema URI context string.
            </p>
          </div>
          <div className="pt-2">
            <Link 
              href="/connection" 
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl transition-all shadow-lg shadow-indigo-600/10 active:scale-98"
            >
              <Plus size={14} />
              Connect Your First DB
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden relative text-zinc-200 bg-zinc-950">
      <Sidebar 
        isOpen={sidebarOpen} 
        onClose={() => setSidebarOpen(false)} 
        connections={connectedDbs}
        activeDbId={activeDb?._id || activeDb?.id} // Fallback support
        onSelectDb={handleSelectDatabase}
        currentSessionId={currentthreadId}
        onSelectSession={(id) => {
          console.log("[Dashboard] Switching session target to conversation thread:", id);
          setCurrentthreadId(id);
        }}
      />

      <main className="flex-1 flex flex-col h-full relative overflow-hidden w-full">
        <header className="h-14 border-b border-zinc-800/80 flex items-center justify-between px-4 md:px-6 bg-zinc-900/20 backdrop-blur-sm z-10 shrink-0 gap-2">
          <div className="flex items-center gap-2 truncate">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-1.5 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100 rounded-md md:hidden transition-colors mr-1 shrink-0"
            >
              <Menu size={18} />
            </button>
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
            <p className="text-xs font-medium text-zinc-300 truncate">
              Active Context: <span className="font-semibold text-white font-mono">{activeDb?.dbName || 'Unset'}</span>
            </p>
          </div>

          <div className="text-[11px] text-zinc-400 flex items-center gap-1.5 border border-zinc-800 bg-zinc-900/60 px-2.5 py-1 rounded shrink-0">
            <Cpu size={12} className="text-indigo-400" />
            <span className="font-bold uppercase text-indigo-300 tracking-wider text-[10px] font-mono">
              {activeDb?.dbType || 'unknown'} Engine
            </span>
          </div>
        </header>

        <div className="flex-1 flex overflow-hidden w-full relative">
          <div className="flex-1 h-full overflow-hidden">
            <ChatInterface 
              activeDbId={activeDb?._id} 
              sessionId={currentthreadId}
              initialHistory={sessionHistory} 
            />
          </div>

          <div className="hidden lg:flex h-full shrink-0">
            <SchemaExplorer activeDbId={activeDb?._id || activeDb?.id} activeDbType={activeDb?.dbType} />
          </div>
        </div>
      </main>
    </div>
  );
}