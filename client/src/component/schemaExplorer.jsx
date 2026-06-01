"use client";

import React, { useState, useEffect } from 'react';
import { Columns, Table, ChevronDown, ChevronRight, Layers, RefreshCw, AlertTriangle } from 'lucide-react';
import { useAuthStore } from '../store/authStore';

export function SchemaExplorer({ activeDbId, activeDbType }) {
  const [isOpen, setIsOpen] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [schemaData, setSchemaData] = useState([]);
  const [expandedTables, setExpandedTables] = useState({});
  const [fetchError, setFetchError] = useState(null);
  const userInfo = useAuthStore((state) => state.userInfo);
  console.log(userInfo);
  const currentUserId = userInfo.id;

  const syncDatabaseSchema = async (showLoadingAnimation = true) => {
    if (!activeDbId) return;
    
    if (showLoadingAnimation) {
      setIsSyncing(true);
    }
    setFetchError(null);

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_URL}/api/db/schema/${activeDbId}?userId=${currentUserId}`);
      const data = await response.json();

      if (response.ok && data.status === 'SUCCESS') {
        const rawTablesArray = data.data?.schemaMap?.tables || [];
        
        const formattedTables = rawTablesArray
          .filter(table => table.name !== '_prisma_migrations') 
          .map((table) => {
            let processedColumns = [];

            if (table.columns && typeof table.columns === 'object' && !Array.isArray(table.columns)) {
              processedColumns = Object.entries(table.columns).map(([colName, colDetails]) => ({
                name: colName,
                type: typeof colDetails === 'string' ? colDetails : (colDetails.type || 'varchar'),
                isPrimary: colDetails.isPrimary || colName.toLowerCase() === 'id'
              }));
            } else if (Array.isArray(table.columns)) {
              processedColumns = table.columns;
            }

            return {
              tableName: table.name, 
              columns: processedColumns
            };
          });

        setSchemaData(formattedTables);
        
        if (formattedTables.length > 0) {
          const fallbackTable = formattedTables[0].tableName;
          const coreUserNode = formattedTables.find(t => t.tableName.toLowerCase() === 'user')?.tableName;
          setExpandedTables({ [coreUserNode || fallbackTable]: true });
        }
      } else {
        throw new Error(data.message || 'Failed to capture remote structure catalogs.');
      }
    } catch (err) {
      setFetchError(err.message || 'Failed connecting to schema indexer.');
      setSchemaData([]);
    } finally {
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    syncDatabaseSchema(true);
  }, [activeDbId]);

  const toggleTable = (tableName) => {
    setExpandedTables(prev => ({ ...prev, [tableName]: !prev[tableName] }));
  };

  if (!isOpen) {
    return (
      <button 
        onClick={() => setIsOpen(true)}
        className="w-10 border-l border-zinc-800 bg-zinc-900/20 hover:bg-zinc-900/60 flex flex-col items-center pt-4 gap-4 text-zinc-500 hover:text-zinc-300 transition-all shrink-0 select-none"
      >
        <Layers size={14} />
        <span className="[writing-mode:vertical-lr] text-[10px] font-bold uppercase tracking-wider">Schema Tree</span>
      </button>
    );
  }

  return (
    <aside className="w-64 border-l border-zinc-800 bg-zinc-900/40 flex flex-col h-full shrink-0 transition-all select-none">
      
      <div className="p-3.5 border-b border-zinc-800 flex items-center justify-between bg-zinc-950/20">
        <div className="flex items-center gap-2 text-zinc-300 font-medium text-xs truncate mr-1">
          <Layers size={14} className="text-indigo-400 shrink-0" />
          <span className="truncate">Schema Explorer</span>
        </div>
        
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={() => syncDatabaseSchema(true)}
            disabled={isSyncing || !activeDbId}
            title="Force re-index connection schema metadata"
            className="p-1.5 border border-zinc-800 hover:border-zinc-700 bg-zinc-950/40 hover:bg-zinc-900 rounded-md text-zinc-400 hover:text-zinc-200 transition-all disabled:opacity-40"
          >
            <RefreshCw size={11} className={`${isSyncing ? 'animate-spin text-indigo-400' : ''}`} />
          </button>
          
          <button 
            onClick={() => setIsOpen(false)}
            className="text-[10px] font-bold text-zinc-500 hover:text-zinc-300 px-1.5 py-1 border border-zinc-800 hover:border-zinc-700 bg-zinc-950/40 rounded transition-all"
          >
            Hide
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        <div className="flex items-center justify-between px-1 mb-3">
          <span className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider">
            Tables & Fields
          </span>
          {isSyncing && (
            <span className="text-[9px] text-indigo-400 font-medium animate-pulse font-mono">
              syncing...
            </span>
          )}
        </div>

        {fetchError && (
          <div className="p-2.5 bg-rose-950/20 border border-rose-900/30 rounded-xl text-rose-400 text-[11px] leading-normal flex items-start gap-2">
            <AlertTriangle size={13} className="shrink-0 mt-0.5 text-rose-500" />
            <p className="font-mono text-left">{fetchError}</p>
          </div>
        )}

        {!fetchError && schemaData.length === 0 && !isSyncing && (
          <p className="text-[11px] text-zinc-600 font-mono italic px-1">
            No tables mapped in this schema database.
          </p>
        )}

        {!fetchError && schemaData.map((table) => {
          const isTableExpanded = expandedTables[table.tableName];
          
          return (
            <div key={table.tableName} className="space-y-1">
              <button
                onClick={() => toggleTable(table.tableName)}
                className="w-full flex items-center justify-between py-1 px-1.5 rounded hover:bg-zinc-900/80 text-left group transition-all text-xs"
              >
                <div className="flex items-center gap-1.5 truncate">
                  <Table size={13} className="text-zinc-500 group-hover:text-indigo-400 shrink-0 transition-colors" />
                  <span className="font-mono text-zinc-300 group-hover:text-zinc-100 truncate">{table.tableName}</span>
                </div>
                {isTableExpanded ? <ChevronDown size={12} className="text-zinc-600" /> : <ChevronRight size={12} className="text-zinc-600" />}
              </button>

              {isTableExpanded && (
                <div className="pl-5 pr-1 space-y-0.5 border-l border-zinc-800/60 ml-3 mt-0.5">
                  {table.columns.map((col) => (
                    <div 
                      key={col.name} 
                      className="flex items-center justify-between py-1 px-1.5 text-[11px] font-mono group rounded hover:bg-zinc-900/30"
                    >
                      <div className="flex items-center gap-1.5 truncate">
                        <Columns size={10} className={col.isPrimary ? 'text-amber-500' : 'text-zinc-600'} />
                        <span className={`truncate ${col.isPrimary ? 'text-zinc-200 font-semibold' : 'text-zinc-400 group-hover:text-zinc-300'}`}>
                          {col.name}
                        </span>
                      </div>
                      <span className="text-[9px] text-zinc-600 font-normal shrink-0 pl-1 uppercase">
                        {col.type}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </aside>
  );
}