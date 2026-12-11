// Causal Donchian breakout bot for the btc-ledger make.fun competition.
// Reads one 15-minute candle per line on stdin (BTC-quoted, integer pBTC units)
// and answers one JSON action per line: hold, buy, or sell.
// Pure function of history: deterministic, no network, no clock, no randomness.

const STEP_MS = 900000n; // 15 minutes
const LOOKBACK = 24; // candles (6 hours) for the breakout window
const BUY_PCT = 60; // integer percent of total equity, must be within 20..100
const SELL_PCT = 100; // flat the asset entirely
const GAP_BP = 5; // entry must clear the window high by at least 5 basis points

interface Candle {
  asset: string;
  t: bigint;
  open: bigint;
  close: bigint;
}

interface Pending {
  action: 'buy' | 'sell';
  pct: number;
  fillT: bigint;
}

// Per-asset state: close history (oldest first) and position flag.
const closes = new Map<string, bigint[]>();
const held = new Map<string, boolean>();
const pending = new Map<string, Pending>();

function lineOf(s: string): Candle | null {
  const t0 = s.indexOf('{');
  const t1 = s.lastIndexOf('}');
  if (t0 < 0 || t1 <= t0) return null;
  const obj = JSON.parse(s.slice(t0, t1 + 1)) as Record<string, unknown>;
  const asset = String(obj.asset);
  const t = BigInt(String(obj.t));
  const open = BigInt(String(obj.open));
  const close = BigInt(String(obj.close));
  return { asset, t, open, close };
}

function decision(c: Candle): { action: string; pct?: number } {
  const hist = closes.get(c.asset) ?? [];
  const n = hist.length;
  const isHeld = held.get(c.asset) ?? false;
  if (!isHeld && n >= LOOKBACK) {
    const w = hist.slice(n - LOOKBACK, n);
    let hi = w[0];
    for (let i = 1; i < w.length; i++) if (w[i] > hi) hi = w[i];
    if (c.close > hi) {
      const need = (hi * BigInt(1000 + GAP_BP)) / 1000n;
      if (c.close >= need) return { action: 'buy', pct: BUY_PCT };
    }
  } else if (isHeld && n >= LOOKBACK) {
    const w = hist.slice(n - LOOKBACK, n);
    let lo = w[0];
    for (let i = 1; i < w.length; i++) if (w[i] < lo) lo = w[i];
    if (c.close < lo) return { action: 'sell', pct: SELL_PCT };
  }
  return { action: 'hold' };
}

let input = '';
let done = false;

function feed(chunk: string): void {
  input += chunk;
  let idx: number;
  while (!done && (idx = input.indexOf('\n')) >= 0) {
    const raw = input.slice(0, idx);
    input = input.slice(idx + 1);
    handleLine(raw);
  }
}

function handleLine(raw: string): void {
  const c = lineOf(raw);
  if (!c) return;
  // 1) A trade decided on the previous candle for this asset fills at this open.
  const p = pending.get(c.asset);
  if (p && p.fillT === c.t) {
    if (p.action === 'buy') held.set(c.asset, true);
    else held.set(c.asset, false);
    pending.delete(c.asset);
  }
  // 2) Decide from history (excludes this candle's close).
  const d = decision(c);
  if (d.action !== 'hold') {
    pending.set(c.asset, { action: d.action as 'buy' | 'sell', pct: d.pct as number, fillT: c.t + STEP_MS });
  }
  // 3) Remember this close.
  let h = closes.get(c.asset);
  if (!h) { h = []; closes.set(c.asset, h); }
  h.push(c.close);
  // 4) Answer.
  const out = d.action === 'hold' ? '{"action":"hold"}' : JSON.stringify({ action: d.action, pct: d.pct });
  process.stdout.write(out + '\n');
}

function finish(): void {
  done = true;
  if (input.length > 0) handleLine(input);
}

process.stdin.setEncoding('utf8');
process.stdin.on('data', feed);
process.stdin.on('end', finish);
