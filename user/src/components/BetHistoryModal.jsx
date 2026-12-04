import React from 'react';
import { History, RefreshCw } from 'lucide-react';
import BetHistoryList from './BetHistoryList';

export default function BetHistoryModal({
  bets = [],
  currency = 'INR',
  lang = 'en',
  isSignedIn = true,
  onRefresh,
  onClose
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-fade-in select-none">
      <div className="bg-[#101c27] border border-white/10 rounded-3xl max-w-lg w-full max-h-[85vh] flex flex-col p-5 sm:p-6 text-white shadow-2xl relative">
        <div className="flex items-center justify-between gap-3 mb-4 pb-3 border-b border-white/10 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-600 to-orange-500 flex items-center justify-center text-white shadow-lg shadow-orange-500/20">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black tracking-wide" style={{ fontFamily: "'Chakra Petch', sans-serif" }}>
                BET HISTORY
              </h3>
              <p className="text-xs text-gray-400">Your recent rounds &amp; payouts</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {onRefresh && (
              <button
                type="button"
                onClick={onRefresh}
                title="Refresh history"
                aria-label="Refresh history"
                className="p-2 rounded-lg bg-black/40 hover:bg-white/10 border border-white/5 text-gray-300 hover:text-white transition-colors cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="text-gray-400 hover:text-white text-xl font-bold p-1.5 rounded-lg cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain pr-0.5 scrollbar-thin">
          <BetHistoryList
            bets={bets}
            currency={currency}
            lang={lang}
            isSignedIn={isSignedIn}
          />
        </div>
      </div>
    </div>
  );
}
