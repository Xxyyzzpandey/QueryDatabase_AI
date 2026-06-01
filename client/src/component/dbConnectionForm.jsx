"use client";

import React, { useState } from 'react';
import { Database, ShieldCheck, CheckCircle2, AlertCircle, ArrowLeft, Loader2, ServerCrash } from 'lucide-react';
import Link from 'next/link';

export function ConnectionForm() {
  const [dbType, setDbType] = useState('postgres');
  const [formData, setFormData] = useState({
    name: '',
    connectionString: ''
  });
  
  const [testStatus, setTestStatus] = useState('idle'); // 'idle' | 'testing' | 'success' | 'error'
  const [saveStatus, setSaveStatus] = useState('idle'); // 'idle' | 'saving' | 'saved' | 'save_error'
  const [serverMessage, setServerMessage] = useState('');

  const handleDbTypeChange = (type) => {
    setDbType(type);
    setFormData(prev => ({ ...prev, connectionString: prev.connectionString || '' }));
    setTestStatus('idle');
    setSaveStatus('idle');
    setServerMessage('');
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (testStatus === 'success') {
      setTestStatus('idle');
      setSaveStatus('idle');
    }
  };

  const handleTestConnection = async (e) => {
    e.preventDefault();
    setTestStatus('testing');
    setSaveStatus('idle');
    setServerMessage('');
    
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_URL}/api/db/testconnection`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dbType: dbType,
          connectionString: formData.connectionString
        })
      });

      const data = await response.json();
      console.log(data)
      if (response.ok && data.status === 'CONNECTED') {
        setTestStatus('success');
        setServerMessage(data.message || 'Connection verified successfully!');
      } else {
        setTestStatus('error');
        setServerMessage(data.message || 'Database connection diagnostic failure.');
      }
    } catch (error) {
      setTestStatus('error');
      setServerMessage('Failed to communicate with the verification engine layer.');
    }
  };

  const handleSaveConnection = async () => {
    if (!formData.name || !formData.connectionString) return;
    
    setSaveStatus('saving');
    setServerMessage('');

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_URL}/api/connect`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: "6a129505ca60afd32ae5a93a", 
          dbName: formData.name,
          dbType: dbType,
          connectionString: formData.connectionString
        })
      });

      const data = await response.json();
      console.log("db connection ",data);
      if (response.ok && data.status === 'CONNECTED') {
        setSaveStatus('saved');
        setServerMessage(data.message || 'Database configurations stored cleanly.');
      } else {
        setSaveStatus('save_error');
        setServerMessage(data.message || 'Storage repository synchronization failure.');
      }
    } catch (error) {
      setSaveStatus('save_error');
      setServerMessage('Critical network routing fault encountered processing pipeline targets.');
    }
  };

  const getStringPlaceholder = () => {
    if (dbType === 'postgres') return 'postgresql://user:password@localhost:5432/mydb';
    if (dbType === 'mongodb') return 'mongodb+srv://user:password@cluster0.abcde.mongodb.net/mydb';
    return 'mysql://user:password@localhost:3306/mydb';
  };

  return (
    <div className="max-w-xl mx-auto w-full bg-zinc-900/40 border border-zinc-800/80 rounded-2xl p-6 shadow-2xl relative overflow-hidden my-6">
      
      <div className="absolute top-0 left-1/4 right-1/4 h-[1px] bg-gradient-to-r from-transparent via-indigo-500 to-transparent opacity-80" />

      <div className="flex items-center justify-between mb-6 pb-4 border-b border-zinc-800/80">
        <div className="flex items-center gap-3">
          <Link href="/dashboard" className="p-2 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100 rounded-lg border border-transparent hover:border-zinc-700/60 transition-all mr-1">
            <ArrowLeft size={16} />
          </Link>
          <div>
            <h2 className="text-base font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-zinc-50 via-zinc-100 to-zinc-300">
              Connect New Database
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Provide a direct URI string to index structural schemas instantly
            </p>
          </div>
        </div>
        <div className="p-2 bg-zinc-900/80 border border-zinc-800 rounded-xl text-zinc-300 shadow-inner">
          <ShieldCheck size={18} className="text-indigo-400" />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-6">
        {['postgres', 'mysql', 'mongodb'].map((type) => {
          const isSelected = dbType === type;
          return (
            <button
              key={type}
              type="button"
              disabled={testStatus === 'testing' || saveStatus === 'saving'}
              onClick={() => handleDbTypeChange(type)}
              className={`p-3.5 rounded-xl border text-center transition-all flex flex-col items-center justify-center gap-2 capitalize font-medium text-xs ${
                isSelected 
                  ? 'bg-indigo-600/10 border-indigo-500 text-zinc-100 font-semibold shadow-[0_0_15px_rgba(99,102,241,0.1)]' 
                  : 'bg-zinc-900/40 border-zinc-800/60 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
              } disabled:opacity-50`}
            >
              <Database size={16} className={isSelected ? 'text-indigo-400' : 'text-zinc-500'} />
              <span>{type === 'postgres' ? 'PostgreSQL' : type === 'mongodb' ? 'MongoDB' : 'MySQL'}</span>
            </button>
          );
        })}
      </div>

      <form onSubmit={handleTestConnection} className="space-y-5">
        <div>
          <label className="block text-xs font-semibold text-zinc-200 tracking-wide mb-2">
            Connection Display Name
          </label>
          <input
            type="text"
            name="name"
            required
            disabled={saveStatus === 'saving' || saveStatus === 'saved'}
            value={formData.name}
            onChange={handleInputChange}
            placeholder="e.g., Production_Postgres"
            className="w-full bg-zinc-950 border border-zinc-800 focus:border-indigo-500/80 rounded-lg px-3.5 py-2.5 text-xs text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-indigo-500/30 transition-all shadow-inner disabled:opacity-50"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-xs font-semibold text-zinc-200 tracking-wide">
              Connection String (URI)
            </label>
            <span className="text-[10px] text-indigo-400 font-bold font-mono uppercase bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20 tracking-wider">
              {dbType}
            </span>
          </div>
          <textarea
            name="connectionString"
            required
            rows={3}
            disabled={saveStatus === 'saving' || saveStatus === 'saved'}
            value={formData.connectionString}
            onChange={handleInputChange}
            placeholder={getStringPlaceholder()}
            className="w-full bg-zinc-950 border border-zinc-800 focus:border-indigo-500/80 rounded-lg px-3.5 py-2.5 text-xs text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-indigo-500/30 transition-all font-mono resize-none leading-relaxed shadow-inner disabled:opacity-50"
          />
        </div>

        {testStatus === 'success' && saveStatus === 'idle' && (
          <div className="p-3.5 bg-emerald-950/30 border border-emerald-500/30 rounded-xl flex items-start gap-3 text-emerald-300 text-xs">
            <CheckCircle2 size={16} className="shrink-0 mt-0.5 text-emerald-400" />
            <div>
              <p className="font-bold text-zinc-100">Handshake Verified!</p>
              <p className="text-emerald-400/80 mt-0.5 text-[11px]">{serverMessage}</p>
            </div>
          </div>
        )}

        {testStatus === 'error' && (
          <div className="p-3.5 bg-rose-950/30 border border-rose-500/30 rounded-xl flex items-start gap-3 text-rose-300 text-xs">
            <AlertCircle size={16} className="shrink-0 mt-0.5 text-rose-400" />
            <div>
              <p className="font-bold text-zinc-100">Handshake Failure.</p>
              <p className="text-rose-400/80 mt-0.5 text-[11px]">{serverMessage}</p>
            </div>
          </div>
        )}

        {saveStatus === 'saved' && (
          <div className="p-3.5 bg-indigo-950/40 border border-indigo-500/40 rounded-xl flex items-start gap-3 text-indigo-300 text-xs shadow-[0_0_20px_rgba(99,102,241,0.15)]">
            <Database size={16} className="shrink-0 mt-0.5 text-indigo-400 animate-pulse" />
            <div>
              <p className="font-bold text-zinc-500-100 text-white">Schema Saved & Catalogued</p>
              <p className="text-indigo-300/80 mt-0.5 text-[11px]">{serverMessage}</p>
            </div>
          </div>
        )}

        {saveStatus === 'save_error' && (
          <div className="p-3.5 bg-amber-950/30 border border-amber-500/30 rounded-xl flex items-start gap-3 text-amber-300 text-xs">
            <ServerCrash size={16} className="shrink-0 mt-0.5 text-amber-400" />
            <div>
              <p className="font-bold text-zinc-100">Indexing Engine Exception</p>
              <p className="text-amber-400/80 mt-0.5 text-[11px]">{serverMessage}</p>
            </div>
          </div>
        )}

        <div className="pt-4 flex items-center justify-end gap-3 border-t border-zinc-800/80 mt-6">
          <button
            type="submit"
            disabled={testStatus === 'testing' || saveStatus === 'saving' || saveStatus === 'saved'}
            className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 disabled:bg-zinc-900 disabled:border-zinc-900 text-zinc-100 disabled:text-zinc-600 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5"
          >
            {testStatus === 'testing' && <Loader2 size={13} className="animate-spin text-indigo-400" />}
            Test Connection
          </button>
          
          <button
            type="button"
            onClick={handleSaveConnection}
            disabled={testStatus !== 'success' || saveStatus === 'saving' || saveStatus === 'saved'}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-800 disabled:text-zinc-500 text-white font-bold rounded-lg text-xs transition-all shadow-lg shadow-indigo-600/10 flex items-center gap-1.5"
          >
            {saveStatus === 'saving' && <Loader2 size={13} className="animate-spin text-zinc-100" />}
            Save & Index Schema
          </button>
        </div>
      </form>
    </div>
  );
}