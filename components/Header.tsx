import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="w-full bg-card border-b border-slate-700 py-4 px-6 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-tr from-primary to-secondary rounded-lg flex items-center justify-center shadow-lg shadow-primary/20">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
            AI 换装大师 <span className="text-primary font-normal text-sm">StyleSwap</span>
          </h1>
        </div>
        <div className="flex items-center gap-4 text-sm text-slate-400">
          <span className="hidden md:inline">由 Gemini 2.5 Flash 驱动</span>
        </div>
      </div>
    </header>
  );
};