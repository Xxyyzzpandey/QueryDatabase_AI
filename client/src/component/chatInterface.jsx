"use client";

import React, { useState, useEffect } from 'react';
import { Send, Terminal, Loader2, AlertTriangle, ShieldAlert, CheckCircle2, XCircle, Database } from 'lucide-react';

const formatQueryString = (queryStr) => {
  if (!queryStr) return "";
  try {
    if (queryStr.trim().startsWith('{') || queryStr.trim().startsWith('[')) {
      const parsed = JSON.parse(queryStr);
      return JSON.stringify(parsed, null, 2);
    }
  } catch (e) {
console.log(e)  }
  return queryStr;
};

function DataOutputInspector({ dataPayload }) {
  if (!dataPayload) return null;
  
  const rows = Array.isArray(dataPayload) ? dataPayload : [dataPayload];

  if (rows.length === 0) {
    return (
      <div className="w-full mt-2 p-3 bg-zinc-900/40 border border-zinc-800 rounded-lg text-[11px] text-zinc-400 italic">
        Empty result set returned (0 records match specified query scope).
      </div>
    );
  }

  const headings = Object.keys(rows[0] || {});

  return (
    <div className="w-full mt-2 border border-zinc-800 rounded-lg overflow-hidden bg-zinc-900/20">
      <div className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-900/60 border-b border-zinc-800 text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
        <Database size={11} className="text-indigo-400" />
        <span>Query Execution Results ({rows.length} {rows.length === 1 ? 'row' : 'rows'})</span>
      </div>
      
      <div className="max-w-full overflow-x-auto overflow-y-auto max-h-64 custom-scrollbar">
        <table className="w-full border-collapse text-left text-[11px] font-mono">
          <thead>
            <tr className="bg-zinc-900/80 border-b border-zinc-800 text-zinc-400 select-none">
              {headings.map((head) => (
                <th key={head} className="p-2 border-r border-zinc-800 font-semibold last:border-r-0">
                  {head}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/60 text-zinc-300">
            {rows.map((row, rowIndex) => (
              <tr key={rowIndex} className="hover:bg-zinc-900/30 transition-colors odd:bg-zinc-950/40">
                {headings.map((head) => {
                  const val = row[head];
                  return (
                    <td key={head} className="p-2 border-r border-zinc-800/60 font-normal last:border-r-0 max-w-xs truncate whitespace-pre">
                      {typeof val === 'object' && val !== null ? JSON.stringify(val) : String(val ?? '')}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function ChatInterface({ activeDbId, sessionId, initialHistory }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [runtimeError, setRuntimeError] = useState(null);

  const [pendingAction, setPendingAction] = useState(null); 

  useEffect(() => {
    setMessages(initialHistory || []);
    setRuntimeError(null);
    setPendingAction(null);
  }, [initialHistory, activeDbId, sessionId]);

  const handleQuerySubmit = async (e) => {
    e.preventDefault();
    if (!input.trim() || !activeDbId || isSubmitting || pendingAction) return;

    setRuntimeError(null);
    setIsSubmitting(true);

    const originalInput = input;
    const userMessage = { 
      role: 'user', 
      sender: 'user', 
      message: originalInput 
    };
    
    setMessages(prev => [...prev, userMessage]);
    setInput('');

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_URL}/api/query`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          threadId: sessionId, 
          dbId: activeDbId,
          userPrompt: originalInput
        })
      });

      const data = await response.json();
      console.log("query response data",data)
      if (!response.ok) {
        throw new Error(data.message || 'The backend gateway rejected the processing node pipeline.');
      }

      if (data.status === 'REQUIRES_APPROVAL') {
        setPendingAction({
          sql: data.sql,
          prompt: originalInput
        });
        
        setMessages(prev => [...prev, {
          role: 'assistant',
          sender: 'assistant',
          message: '⚠️ Interception Trap: The requested natural language instruction maps to a mutating database operations transaction. Please approve or reject the statement execution before advancing.',
          isNotice: true
        }]);
      } 
      else if (data.status === 'SUCCESS') {
        setMessages(prev => [...prev, { 
          role: 'assistant', 
          sender: 'assistant',
          message: data.result || 'Pipeline executed successfully.',
          executedQuery: data.executedQuery,
          result: data.result 
        }]);
      } else {
        setRuntimeError(data.message || 'The database rejected this query configuration.');
      }
    } catch (err) {
      setRuntimeError(err.message || 'Network connectivity drop encountered during pipeline processing.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleActionResolution = async (isApproved) => {
    if (!pendingAction || isSubmitting) return;

    setIsSubmitting(true);
    setRuntimeError(null);

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_URL}/api/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          threadId: sessionId,
          action: isApproved ? 'APPROVE' : 'REJECT'
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Action handler transaction fault.');
      }

      if (data.status === 'SUCCESS') {
        setPendingAction(null);
        
        setMessages(prev => [...prev, {
          role: 'assistant',
          sender: 'assistant',
          message: isApproved 
            ? `Write operation confirmed and committed to master nodes successfully.`
            : ' Mutation script rejected by operator. Transaction state rolled back safely.',
          executedQuery: data.executedQuery || pendingAction.sql,
          result: data.data 
        }]);
      } else {
        setRuntimeError(data.error || 'Database pipeline execution rejected authorization token.');
      }
    } catch (err) {
      setRuntimeError(err.message || 'Failed to dispatch verification state updates.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col h-full w-full bg-zinc-950">
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, i) => {
          const isUser = msg.sender === 'user';
          const messageText = msg.message;
          const targetSql = msg.executedQuery;
          const resultSet = msg.result; 

          return (
            <div key={i} className={`flex flex-col w-full max-w-2xl ${isUser ? 'ml-auto items-end' : 'mr-auto items-start'}`}>
              <div className={`p-3 rounded-xl text-xs leading-relaxed max-w-xl ${
                isUser 
                  ? 'bg-indigo-600 text-white font-medium' 
                  : msg.isNotice 
                    ? 'bg-amber-950/20 border border-amber-500/30 text-amber-300 font-medium'
                    : 'bg-zinc-900/80 border border-zinc-800 text-zinc-200 font-mono'
              }`}>
                {typeof messageText === 'object' ? JSON.stringify(messageText, null, 2) : messageText}
              </div>
              
              {targetSql && (
                <div className="w-full mt-1.5 p-2.5 bg-zinc-950 border border-zinc-800 rounded-lg text-[10px] font-mono text-emerald-400 overflow-x-auto whitespace-pre-wrap">
                  <span className="text-zinc-600 select-none block text-[9px] uppercase font-bold tracking-wider mb-1">Executed Statement:</span>
                  {formatQueryString(targetSql)}
                </div>
              )}

              {resultSet && <DataOutputInspector dataPayload={resultSet} />}
            </div>
          );
        })}

        {isSubmitting && (
          <div className="flex items-center gap-2 text-xs text-zinc-500 font-mono p-2">
            <Loader2 size={13} className="animate-spin text-indigo-500" />
            <span>Processing transaction lifecycle pipelines...</span>
          </div>
        )}

        {runtimeError && (
          <div className="p-3.5 bg-rose-950/20 border border-rose-500/30 rounded-xl flex items-start gap-3 max-w-xl text-rose-300 text-xs">
            <AlertTriangle size={16} className="shrink-0 mt-0.5 text-rose-400" />
            <div>
              <p className="font-bold text-zinc-100">Gateway Transaction Abort</p>
              <p className="text-rose-400/80 mt-0.5 text-[11px] leading-normal font-mono">{runtimeError}</p>
            </div>
          </div>
        )}
      </div>

      <div className="p-4 border-t border-zinc-900 bg-zinc-950">
        
        {!activeDbId && (
          <div className="w-full p-3 bg-zinc-900/40 border border-zinc-800/80 rounded-xl flex items-center gap-2 text-zinc-500 text-xs font-medium">
            <ShieldAlert size={14} className="text-amber-500" />
            <span>Select an active connection in the sidebar to write questions.</span>
          </div>
        )}

        {activeDbId && pendingAction && (
          <div className="w-full p-4 bg-zinc-900/60 border border-zinc-800 rounded-xl space-y-3">
            <div className="flex flex-col gap-1">
              <span className="text-[10px] font-bold tracking-wider text-amber-500 uppercase">Operator Authorization Requested</span>
              <pre className="text-zinc-400 text-[11px] font-mono bg-zinc-950 p-2.5 rounded-lg border border-zinc-800/80 overflow-x-auto max-h-40 whitespace-pre">
                {formatQueryString(pendingAction.sql)}
              </pre>
            </div>
            
            <div className="flex items-center gap-2 justify-end">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => handleActionResolution(false)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700/80 disabled:opacity-40 text-zinc-300 font-medium text-xs rounded-lg border border-zinc-700 transition-all"
              >
                <XCircle size={13} className="text-rose-400" />
                Reject Action
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => handleActionResolution(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white font-semibold text-xs rounded-lg shadow-md shadow-indigo-600/10 transition-all"
              >
                <CheckCircle2 size={13} className="text-emerald-300" />
                Approve & Execute
              </button>
            </div>
          </div>
        )}

        {activeDbId && !pendingAction && (
          <form onSubmit={handleQuerySubmit} className="flex items-center gap-2 relative">
            <input
              type="text"
              disabled={isSubmitting}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="e.g., Update product categories where stock count is 0"
              className="w-full bg-zinc-900/60 border border-zinc-800 focus:border-indigo-500/80 rounded-xl pl-4 pr-12 py-3 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-indigo-500/30 transition-all font-medium disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={!input.trim() || isSubmitting}
              className="absolute right-2 p-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-800 text-white disabled:text-zinc-600 rounded-lg transition-all shadow-md"
            >
              <Send size={13} />
            </button>
          </form>
        )}
      </div>

    </div>
  );
}