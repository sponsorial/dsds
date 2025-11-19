import React from 'react';
import { FriendCode } from '../types';
import { Copy, CheckCheck } from 'lucide-react';

interface CodeResultProps {
  friendCode: FriendCode;
}

const CodeResult: React.FC<CodeResultProps> = ({ friendCode }) => {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(friendCode.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-slate-800/50 border border-indigo-500/30 rounded-lg p-4 flex items-center justify-between group hover:border-indigo-500/60 transition-colors">
      <div className="flex flex-col">
        <span className="text-xs text-indigo-300 mb-1 font-mono">CODE</span>
        <span className="text-lg font-bold text-white tracking-widest font-mono">{friendCode.code}</span>
        <span className="text-xs text-slate-500 mt-1">
          Created: {new Date(friendCode.dateCreated).toLocaleDateString()}
        </span>
      </div>
      
      <div className="flex items-center gap-3">
        <div className={`px-2 py-1 rounded text-xs font-bold uppercase ${friendCode.redeemed ? 'bg-red-900/30 text-red-400' : 'bg-green-900/30 text-green-400'}`}>
          {friendCode.redeemed ? 'Redeemed' : 'Active'}
        </div>
        <button 
          onClick={handleCopy}
          className="p-2 rounded-md bg-slate-700 hover:bg-indigo-600 text-white transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-400"
          title="Copy Code"
        >
          {copied ? <CheckCheck size={18} /> : <Copy size={18} />}
        </button>
      </div>
    </div>
  );
};

export default CodeResult;