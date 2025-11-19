import React, { useState } from 'react';
import { FriendCode } from '../types';
import { Copy, CheckCheck, ChevronDown, ChevronUp, Terminal } from 'lucide-react';

interface CodeResultProps {
  friendCode: FriendCode | any; // Allow flexibility to render any shape of data
}

const CodeResult: React.FC<CodeResultProps> = ({ friendCode }) => {
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(false);

  // Determine if it's a complex object or primitive
  const isObject = typeof friendCode === 'object' && friendCode !== null;
  
  // Extract primary fields for the card header if they exist, with safe fallbacks
  const codeValue = isObject ? (friendCode.code || 'UNKNOWN_CODE') : String(friendCode);
  const dateValue = isObject ? friendCode.dateCreated : null;
  const isRedeemed = isObject ? friendCode.redeemed === true : false;
  
  // Try to find a "type" field for the badge (handle codeType, type, or unknown)
  const codeType = isObject ? (friendCode.codeType || friendCode.type) : null;

  // Check for MobileInvite to warn user (per guide instructions)
  const isMobileInvite = String(codeType || '').toLowerCase().includes('mobile');

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(codeValue);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Helper to render values safely in the raw data view
  const renderValue = (val: any): string => {
    if (val === null) return 'null';
    if (val === undefined) return 'undefined';
    if (typeof val === 'object') return JSON.stringify(val);
    return String(val);
  };

  return (
    <div className={`
      bg-slate-900/80 border rounded-xl overflow-hidden transition-all duration-200
      ${isMobileInvite 
        ? 'border-rose-500/30 hover:border-rose-500/50 shadow-[0_0_15px_rgba(244,63,94,0.1)]' 
        : 'border-indigo-500/30 hover:border-indigo-500/50 shadow-[0_0_15px_rgba(99,102,241,0.1)]'}
    `}>
      {/* Header - Always Visible & Clickable */}
      <div 
        onClick={() => setExpanded(!expanded)}
        className="p-4 md:p-5 flex items-center justify-between cursor-pointer hover:bg-white/5 transition-colors group"
      >
        <div className="flex flex-col gap-1.5 overflow-hidden">
          
          {/* Badges Row */}
          <div className="flex items-center gap-2 flex-wrap">
            {codeType && (
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase tracking-wider ${
                isMobileInvite 
                  ? 'bg-rose-500/20 text-rose-300 border-rose-500/30' 
                  : 'bg-slate-700 text-slate-300 border-slate-600'
              }`}>
                {codeType}
              </span>
            )}
            
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase tracking-wider ${
              isRedeemed 
                ? 'bg-red-900/30 text-red-400 border-red-800/50' 
                : 'bg-green-900/30 text-green-400 border-green-800/50'
            }`}>
              {isRedeemed ? 'Redeemed' : 'Active'}
            </span>
          </div>

          {/* The Code */}
          <div className="flex items-baseline gap-3">
            <span className="text-lg md:text-xl font-mono font-bold text-white tracking-wider truncate group-hover:text-indigo-200 transition-colors">
              {codeValue}
            </span>
          </div>

          {/* Metadata */}
          {dateValue && (
            <span className="text-xs text-slate-500">
              Created: {new Date(dateValue).toLocaleDateString()} {new Date(dateValue).toLocaleTimeString()}
            </span>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 ml-4 shrink-0">
          <button 
            onClick={handleCopy}
            className="p-2.5 rounded-lg bg-slate-800 hover:bg-indigo-600 text-slate-300 hover:text-white transition-all active:scale-95 border border-slate-700 hover:border-indigo-500 z-10"
            title="Copy Code"
          >
            {copied ? <CheckCheck size={18} /> : <Copy size={18} />}
          </button>
          <div 
            className="p-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 transition-colors border border-slate-700"
            title="Toggle Details"
          >
            {expanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          </div>
        </div>
      </div>

      {/* Expanded Data View */}
      {expanded && (
        <div className="border-t border-slate-800 bg-slate-950/50 p-4 animate-in slide-in-from-top-2">
          <div className="flex items-center gap-2 mb-3 text-xs font-bold text-slate-500 uppercase tracking-widest">
            <Terminal size={12} />
            Raw Data Payload
          </div>
          
          <div className="grid gap-2 bg-slate-950 rounded-lg p-3 border border-slate-800/50">
            {isObject ? (
              Object.entries(friendCode).map(([key, value]) => (
                <div 
                  key={key} 
                  className="flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-4 text-sm font-mono p-1.5 border-b border-slate-800/30 last:border-0 hover:bg-white/5 transition-colors rounded"
                >
                  <span className="text-indigo-400 shrink-0 font-semibold min-w-[140px] select-all">{key}:</span>
                  <span className="text-slate-300 break-all whitespace-pre-wrap select-all">{renderValue(value)}</span>
                </div>
              ))
            ) : (
              <div className="text-sm font-mono text-slate-300 p-2">
                {String(friendCode)}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default CodeResult;