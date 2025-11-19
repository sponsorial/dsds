
import React, { useState, useRef, useEffect } from 'react';
import { exchangeAuthCodeForToken, fetchFriendCodes } from './services/epicService';
import { FriendCode, LoadingState, CodeType } from './types';
import StepIndicator from './components/StepIndicator';
import CodeResult from './components/CodeResult';
import InfoModal from './components/InfoModal';
import { ExternalLink, ShieldCheck, AlertCircle, Search, Terminal, Gamepad2, Monitor, Key, User, Lock, ArrowRight, HelpCircle } from 'lucide-react';

const EPIC_AUTH_URL = "https://epicgames.com/id/api/redirect?clientId=ec684b8c687f479fadea3cb2ad83f5c6&responseType=code";

interface TokenInfo {
  accessToken: string;
  accountId: string;
}

const App: React.FC = () => {
  // Flow State
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [useCorsProxy, setUseCorsProxy] = useState<boolean>(true);
  const [showInfoModal, setShowInfoModal] = useState(false);

  // Data State
  const [authCode, setAuthCode] = useState('');
  const [tokenInfo, setTokenInfo] = useState<TokenInfo | null>(null);
  const [selectedPlatform, setSelectedPlatform] = useState<CodeType>('epic');
  const [fetchedCodes, setFetchedCodes] = useState<FriendCode[] | null>(null);

  const resultsRef = useRef<HTMLDivElement>(null);

  // Check session storage on mount to see if we should show the guide
  useEffect(() => {
    const hasSeenGuide = sessionStorage.getItem('hasSeenGuide');
    if (!hasSeenGuide) {
      setShowInfoModal(true);
      sessionStorage.setItem('hasSeenGuide', 'true');
    }
  }, []);

  const handleAuthRedirect = () => {
    window.open(EPIC_AUTH_URL, '_blank');
    setCurrentStep(2);
  };

  const resetProcess = () => {
    setAuthCode('');
    setTokenInfo(null);
    setFetchedCodes(null);
    setError(null);
    setLoading(false);
    setCurrentStep(1);
    setSelectedPlatform('epic');
  };

  // Step 2: Exchange Code for Token
  const handleGetToken = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authCode.trim()) return;

    setLoading(true);
    setError(null);

    // Smart Parse: Check if user pasted a JSON object or just the code
    let codeToSubmit = authCode.trim();
    
    if (codeToSubmit.startsWith('{')) {
      try {
        const parsed = JSON.parse(codeToSubmit);
        // Prioritize authorizationCode per user request, fallback to code just in case
        if (parsed.authorizationCode) {
          codeToSubmit = parsed.authorizationCode;
        } else if (parsed.code) {
          codeToSubmit = parsed.code;
        }
      } catch (err) {
        // If parsing fails, we assume it's just a raw string that happens to start with {
        console.warn("Failed to parse input as JSON, using raw value.");
      }
    }

    try {
      const tokenData = await exchangeAuthCodeForToken(codeToSubmit, useCorsProxy);
      
      if (!tokenData.access_token || !tokenData.account_id) {
        throw new Error("Invalid response from token exchange");
      }

      setTokenInfo({
        accessToken: tokenData.access_token,
        accountId: tokenData.account_id
      });
      
      setCurrentStep(3);
    } catch (err: any) {
      setError(err.message || "Failed to exchange token");
    } finally {
      setLoading(false);
    }
  };

  // Step 3: Use Token to Fetch Codes
  const handleFetchCodes = async () => {
    if (!tokenInfo) return;
    
    setLoading(true);
    setError(null);
    setFetchedCodes(null); 
    
    try {
      const results = await fetchFriendCodes(
        tokenInfo.accountId, 
        tokenInfo.accessToken, 
        selectedPlatform, 
        useCorsProxy
      );
      setFetchedCodes(results);
      
      // Scroll to results
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } catch (err: any) {
      setError(err.message || "Failed to fetch codes");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-slate-950 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-black flex flex-col items-center py-12 px-4 md:px-6">
      
      {/* Styles for animated waterfall button */}
      <style>{`
        @keyframes waterfall {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        .animate-waterfall {
          background-size: 300% 300%;
          animation: waterfall 4s ease infinite;
        }
      `}</style>

      <InfoModal isOpen={showInfoModal} onClose={() => setShowInfoModal(false)} />

      {/* Header */}
      <header className="mb-10 text-center relative w-full max-w-2xl">
        <div className="absolute right-0 top-0 hidden md:block">
           <button 
            onClick={() => setShowInfoModal(true)}
            className="relative group p-[1px] rounded-full overflow-hidden"
          >
            <span className="absolute inset-0 bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-500 animate-waterfall"></span>
            <div className="relative flex items-center gap-2 text-xs font-bold text-white bg-slate-950 hover:bg-slate-900 transition-colors px-4 py-2 rounded-full">
              <HelpCircle size={16} className="text-indigo-400 group-hover:text-indigo-300" />
              <span>Guide & FAQ</span>
            </div>
          </button>
        </div>

        <div className="inline-flex items-center justify-center p-3 bg-indigo-500/10 rounded-full mb-4 ring-1 ring-indigo-500/50 shadow-[0_0_30px_rgba(99,102,241,0.2)]">
          <Terminal className="text-indigo-400 w-8 h-8" />
        </div>
        <h1 className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-slate-400 tracking-tight mb-2">
          Founder Code Checker
        </h1>
        <p className="text-slate-500 max-w-lg mx-auto mb-4">
          Securely query the Epic Games API to retrieve active or redeemed Founder Friend Codes.
        </p>
        
        {/* Mobile Guide Button */}
        <div className="md:hidden flex justify-center">
          <button 
            onClick={() => setShowInfoModal(true)}
            className="relative group p-[1px] rounded-full overflow-hidden"
          >
             <span className="absolute inset-0 bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-500 animate-waterfall"></span>
             <div className="relative flex items-center gap-2 text-xs font-bold text-white bg-slate-950 hover:bg-slate-900 transition-colors px-4 py-2 rounded-full">
               <HelpCircle size={14} className="text-indigo-400" />
               <span>Read Guide & FAQ</span>
             </div>
          </button>
        </div>
      </header>

      {/* Step Indicator */}
      <StepIndicator step={currentStep} />

      {/* Main Content Area */}
      <main className="w-full max-w-2xl flex flex-col gap-6">
        
        {/* Configuration / Proxy Toggle - Only visible in early steps */}
        {currentStep < 3 && (
          <div className="flex justify-center">
            <div className="flex items-center gap-2 text-sm text-slate-400 bg-slate-900/50 p-2 px-4 rounded-full border border-slate-800 hover:border-slate-700 transition-colors">
              <label className="flex items-center gap-2 cursor-pointer hover:text-white transition-colors">
                <input 
                  type="checkbox" 
                  checked={useCorsProxy} 
                  onChange={(e) => setUseCorsProxy(e.target.checked)}
                  className="rounded border-slate-700 bg-slate-800 text-indigo-500 focus:ring-indigo-500/50"
                />
                <span>Enable CORS Proxy</span>
              </label>
            </div>
          </div>
        )}

        {/* Step 1: Get Auth Code */}
        <div className={`bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8 shadow-xl transition-opacity duration-500 ${currentStep !== 1 ? 'opacity-60 hidden md:block' : 'opacity-100'}`}>
          <div className="flex items-start gap-4">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center text-indigo-400 font-bold shrink-0">1</div>
            <div className="flex-1">
              <h3 className="text-xl font-bold text-white mb-2">Authenticate</h3>
              <p className="text-slate-400 mb-4 text-sm leading-relaxed">
                Sign in to Epic Games to receive your authorization code. Copy the <code className="text-indigo-300 bg-slate-950 px-1.5 py-0.5 rounded">authorizationCode</code> value (or the full JSON response) from the resulting page.
              </p>
              
              <div className="flex flex-wrap items-center gap-3">
                <button 
                  onClick={handleAuthRedirect}
                  disabled={currentStep > 1}
                  className="inline-flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white px-5 py-2.5 rounded-lg font-medium transition-all border border-slate-700 hover:border-slate-600 shadow-lg group disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span>Open Epic Login</span>
                  <ExternalLink size={16} className="group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Step 2: Input Code & Get Token */}
        {(currentStep === 1 || currentStep === 2) && (
          <div className={`bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8 shadow-xl relative overflow-hidden ${currentStep === 2 ? 'ring-2 ring-indigo-500/30' : ''}`}>
            {currentStep === 2 && (
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-1 bg-gradient-to-r from-transparent via-indigo-500 to-transparent opacity-50"></div>
            )}

            <div className="flex items-start gap-4 mb-6">
              <div className="w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center text-indigo-400 font-bold shrink-0">2</div>
              <div className="flex-1">
                <h3 className="text-xl font-bold text-white mb-2">Exchange Code</h3>
                <p className="text-slate-400 text-sm">
                  Paste the <strong>authorization code</strong> or the <strong>full JSON response</strong> below.
                </p>
              </div>
            </div>

            <form onSubmit={handleGetToken} className="space-y-4 animate-in fade-in slide-in-from-top-2">
              <textarea
                value={authCode}
                onChange={(e) => setAuthCode(e.target.value)}
                placeholder='e.g. "479fadea3cb2ad83f5c6..." or {"authorizationCode": "..."}'
                className="w-full min-h-[120px] bg-slate-950 border border-slate-800 text-white placeholder-slate-600 rounded-xl px-4 py-4 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all font-mono text-sm resize-y"
                disabled={loading}
              />

              {error && (
                <div className="flex items-start gap-3 p-4 bg-red-900/20 border border-red-900/50 rounded-xl text-red-200 text-sm animate-in fade-in">
                  <AlertCircle className="shrink-0 mt-0.5" size={18} />
                  <span>{error}</span>
                </div>
              )}

              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={!authCode || loading}
                  className={`flex-1 flex items-center justify-center gap-2 py-4 rounded-xl font-bold text-lg transition-all duration-300 shadow-lg ${
                    !authCode || loading
                      ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                      : 'bg-indigo-600 hover:bg-indigo-500 text-white hover:shadow-indigo-500/25'
                  }`}
                >
                  {loading ? 'Exchanging...' : 'Get Access Token'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Step 3: Token Display & Query Console */}
        {currentStep === 3 && tokenInfo && (
          <div className="animate-in fade-in slide-in-from-bottom-8 duration-500 flex flex-col gap-6">
            
            {/* Session Details Card */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-green-500/20 flex items-center justify-center text-green-400 shrink-0">
                    <Key size={18} />
                  </div>
                  <h3 className="text-lg font-bold text-white">Active Session</h3>
                </div>
                <button 
                  onClick={resetProcess}
                  className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white px-3 py-1.5 rounded-md transition-colors border border-slate-700"
                >
                  New Session
                </button>
              </div>

              <div className="grid gap-4 md:grid-cols-2 mb-2">
                <div className="space-y-1.5">
                  <label className="text-xs text-slate-500 font-medium flex items-center gap-1.5">
                    <User size={12} /> ACCOUNT ID
                  </label>
                  <input 
                    readOnly
                    value={tokenInfo.accountId}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm font-mono text-slate-300 focus:outline-none focus:border-slate-600 select-all cursor-text"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs text-slate-500 font-medium flex items-center gap-1.5">
                    <Lock size={12} /> ACCESS TOKEN
                  </label>
                  <input 
                    readOnly
                    value={tokenInfo.accessToken}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm font-mono text-indigo-300 focus:outline-none focus:border-slate-600 select-all cursor-text"
                  />
                </div>
              </div>
            </div>

            {/* Query Console */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8 shadow-2xl">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0">
                  <div className="font-bold">3</div>
                </div>
                <h3 className="text-xl font-bold text-white">Query Friend Codes</h3>
              </div>
              
              <div className="space-y-6">
                {/* Platform Toggle */}
                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={() => setSelectedPlatform('epic')}
                    className={`flex flex-col items-center justify-center gap-2 p-4 rounded-xl border transition-all ${
                      selectedPlatform === 'epic'
                        ? 'bg-indigo-500/10 border-indigo-500/50 text-white shadow-[0_0_15px_rgba(99,102,241,0.1)]'
                        : 'bg-slate-950 border-slate-800 text-slate-500 hover:border-slate-700 hover:bg-slate-900'
                    }`}
                  >
                    <Monitor size={24} className={selectedPlatform === 'epic' ? 'text-indigo-400' : 'text-slate-600'} />
                    <span className="font-medium">Epic Games</span>
                  </button>

                  <button
                    onClick={() => setSelectedPlatform('xbox')}
                    className={`flex flex-col items-center justify-center gap-2 p-4 rounded-xl border transition-all ${
                      selectedPlatform === 'xbox'
                        ? 'bg-green-500/10 border-green-500/50 text-white shadow-[0_0_15px_rgba(34,197,94,0.1)]'
                        : 'bg-slate-950 border-slate-800 text-slate-500 hover:border-slate-700 hover:bg-slate-900'
                    }`}
                  >
                    <Gamepad2 size={24} className={selectedPlatform === 'xbox' ? 'text-green-400' : 'text-slate-600'} />
                    <span className="font-medium">Xbox</span>
                  </button>
                </div>

                {/* Check Button */}
                <button
                  onClick={handleFetchCodes}
                  disabled={loading}
                  className={`w-full flex items-center justify-center gap-2 py-4 rounded-xl font-bold text-lg transition-all duration-300 shadow-lg ${
                    loading
                      ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                      : 'bg-indigo-600 hover:bg-indigo-500 text-white hover:shadow-indigo-500/25 hover:-translate-y-0.5'
                  }`}
                >
                  {loading ? (
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      <span>Fetching {selectedPlatform === 'epic' ? 'Epic' : 'Xbox'} Codes...</span>
                    </div>
                  ) : (
                    <>
                      <Search size={20} />
                      <span>Check {selectedPlatform === 'epic' ? 'Epic' : 'Xbox'} Codes</span>
                    </>
                  )}
                </button>

                {/* Error Message */}
                {error && (
                  <div className="flex items-start gap-3 p-4 bg-red-900/20 border border-red-900/50 rounded-xl text-red-200 text-sm animate-in fade-in">
                    <AlertCircle className="shrink-0 mt-0.5" size={18} />
                    <span>{error}</span>
                  </div>
                )}

                {/* Results Area */}
                {fetchedCodes && (
                  <div ref={resultsRef} className="pt-6 border-t border-slate-800 animate-in fade-in">
                    <div className="flex items-center gap-2 mb-4 text-slate-400 text-sm">
                      <ShieldCheck size={16} />
                      <span>Query Results ({fetchedCodes.length})</span>
                    </div>

                    {fetchedCodes.length === 0 ? (
                      <div className="text-center py-10 px-4 bg-slate-950/50 rounded-xl border border-slate-800/50 border-dashed">
                        <p className="text-slate-400 font-medium mb-1">No codes found.</p>
                        <p className="text-slate-600 text-sm">This account doesn't seem to have {selectedPlatform} founder codes.</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {fetchedCodes.map((code, idx) => (
                          <CodeResult key={idx} friendCode={code} />
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

      </main>
    </div>
  );
};

export default App;
