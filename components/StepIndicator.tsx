
import React from 'react';

interface StepIndicatorProps {
  step: number;
}

const StepIndicator: React.FC<StepIndicatorProps> = ({ step }) => {
  const steps = [
    { num: 1, label: 'Authorize' },
    { num: 2, label: 'Get Token' },
    { num: 3, label: 'Query API' }
  ];

  return (
    <div className="flex items-center justify-between w-full max-w-md mb-8 relative z-10">
      {steps.map((s) => (
        <div key={s.num} className="flex flex-col items-center gap-2 z-10">
          <div 
            className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all duration-300 ${
              step >= s.num 
                ? 'bg-indigo-500 text-white shadow-[0_0_15px_rgba(99,102,241,0.6)]' 
                : 'bg-slate-800 text-slate-500 border border-slate-700'
            }`}
          >
            {s.num}
          </div>
          <span className={`text-xs font-medium uppercase tracking-wider ${step >= s.num ? 'text-indigo-400' : 'text-slate-600'}`}>
            {s.label}
          </span>
        </div>
      ))}
      {/* Progress Bar Background */}
      <div className="absolute top-5 left-0 w-full h-0.5 bg-slate-800 -z-0"></div>
      {/* Active Progress Bar */}
      <div 
        className="absolute top-5 left-0 h-0.5 bg-indigo-500 transition-all duration-500 ease-out -z-0"
        style={{ width: `${((step - 1) / (steps.length - 1)) * 100}%` }}
      ></div>
    </div>
  );
};

export default StepIndicator;
