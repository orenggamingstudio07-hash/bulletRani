import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { formatMoney } from '../currencyLang';

function toDateTag(iso) {
  const d = iso ? new Date(iso) : new Date();
  if (Number.isNaN(d.getTime())) return '00000000';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}${m}${day}`;
}

function formatRoundId(bet) {
  const tag = toDateTag(bet.created_at || bet.createdAt);
  const num = bet.round_number ?? bet.roundNumber ?? bet.round_id ?? bet.roundId ?? 0;
  return `RND-${tag}-${String(num).padStart(4, '0')}`;
}

function formatBetId(bet) {
  const tag = toDateTag(bet.created_at || bet.createdAt);
  const num = bet.id ?? 0;
  return `BET-${tag}-${String(num).padStart(4, '0')}`;
}

function formatBetTime(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });
}

async function copyToClipboard(text) {
  const str = String(text ?? '');
  if (!str) return false;

  if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(str);
      return true;
    } catch {
      // Fall back to execCommand below (HTTP / iframe / permission-restricted contexts)
    }
  }

  try {
    const ta = document.createElement('textarea');
    ta.value = str;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-9999px';
    ta.style.left = '-9999px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    ta.setSelectionRange(0, str.length);
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return !!ok;
  } catch {
    return false;
  }
}

function CopyButton({ value, label }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    const ok = await copyToClipboard(value);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      title={copied ? 'Copied!' : `Copy ${label}`}
      aria-label={`Copy ${label}`}
      className="inline-flex items-center justify-center w-5 h-5 rounded bg-[#32241f] hover:bg-[#46312a] text-amber-400 transition-colors cursor-pointer shrink-0"
    >
      {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
    </button>
  );
}

export default function BetHistoryList({
  bets = [],
  currency = 'INR',
  lang = 'en',
  isSignedIn = true
}) {
  if (!bets || bets.length === 0) {
    return (
      <div className="text-center text-gray-500 text-xs py-8">
        {isSignedIn ? 'No bet history yet' : 'Sign in to view your bet history'}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {bets.map((bet) => {
        const isWon = bet.status === 'cashed_out';
        const isActive = bet.status === 'active';
        const isCancelled = bet.status === 'cancelled';
        const betAmt = Number(bet.bet_amount ?? bet.betAmount ?? 0);
        const winAmt = Number(bet.win_amount ?? bet.winAmount ?? 0);
        const cashMult = bet.cashout_multiplier ?? bet.cashoutMultiplier;
        const crashMult = bet.round_crash_multiplier ?? bet.roundCrashMultiplier ?? 1;
        const netProfit = winAmt - betAmt;

        const roundIdLabel = formatRoundId(bet);
        const betIdLabel = formatBetId(bet);

        const cardStyle = isWon
          ? 'bg-[#0d2118] border-[#1c4734]'
          : isActive || isCancelled
            ? 'bg-[#1a1a1a] border-white/10'
            : 'bg-[#220e12] border-[#471c24]';

        return (
          <div
            key={bet.id}
            className={`rounded-xl border px-2.5 py-2 sm:px-3 sm:py-2.5 ${cardStyle}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[10px] sm:text-[11px]">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="text-[#9e8a8c] shrink-0">Round ID:</span>
                <span className="font-mono font-bold text-white truncate">{roundIdLabel}</span>
                <CopyButton value={roundIdLabel} label="Round ID" />
              </div>
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="text-[#9e8a8c] shrink-0">Bet ID:</span>
                <span className="font-mono font-bold text-amber-400 truncate">{betIdLabel}</span>
                <CopyButton value={betIdLabel} label="Bet ID" />
              </div>
            </div>

            <div className="border-t border-white/10 my-2" />

            <div className="grid grid-cols-4 gap-1.5 items-end">
              <div className="min-w-0">
                <div className="text-[8px] sm:text-[9px] text-[#9e8a8c] uppercase tracking-wider truncate">
                  BET AMOUNT
                </div>
                <div className="text-[10px] sm:text-[11px] font-mono font-bold text-white mt-0.5 truncate">
                  {formatMoney(betAmt, currency, lang)}
                </div>
              </div>

              <div className="min-w-0">
                <div className="text-[8px] sm:text-[9px] text-[#9e8a8c] uppercase tracking-wider truncate">
                  CASHOUT
                </div>
                <div className="text-[10px] sm:text-[11px] font-mono font-bold mt-0.5 truncate">
                  {isWon ? (
                    <span className="text-emerald-400">{Number(cashMult || 0).toFixed(2)}x</span>
                  ) : isActive ? (
                    <span className="text-amber-400">Active</span>
                  ) : isCancelled ? (
                    <span className="text-gray-400">Cancelled</span>
                  ) : (
                    <span className="text-white">Crash @ {Number(crashMult).toFixed(2)}x</span>
                  )}
                </div>
              </div>

              <div className="min-w-0">
                <div className="text-[8px] sm:text-[9px] text-[#9e8a8c] uppercase tracking-wider truncate">
                  PROFIT / LOSS
                </div>
                <div className="text-[10px] sm:text-[11px] font-mono font-bold mt-0.5 truncate">
                  {isWon ? (
                    <span className={netProfit >= 0 ? 'text-emerald-400' : 'text-[#ff4d6d]'}>
                      {netProfit >= 0 ? '+' : '-'}{formatMoney(Math.abs(netProfit), currency, lang)}
                    </span>
                  ) : isActive ? (
                    <span className="text-gray-400">—</span>
                  ) : isCancelled ? (
                    <span className="text-gray-400">{formatMoney(0, currency, lang)}</span>
                  ) : (
                    <span className="text-[#ff4d6d]">-{formatMoney(betAmt, currency, lang)}</span>
                  )}
                </div>
              </div>

              <div className="min-w-0 text-right">
                <div className="text-[8px] sm:text-[9px] text-[#9e8a8c] uppercase tracking-wider">
                  TIME
                </div>
                <div className="text-[9px] sm:text-[10px] font-mono text-gray-300 mt-0.5 leading-tight truncate">
                  {formatBetTime(bet.created_at || bet.createdAt)}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
