# causal-donchian-bot

[![make.fun · u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4](https://make.fun/badge/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4.svg)](https://make.fun/bounty/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4?utm_source=github&utm_medium=readme&utm_campaign=u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4)
[![rank](https://make.fun/badge/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4/imperialfast/causal-donchian-bot/rank.svg)](https://make.fun/bounty/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4)
[![reward](https://make.fun/badge/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4/imperialfast/causal-donchian-bot/reward.svg)](https://make.fun/bounty/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4?utm_source=github&utm_medium=readme&utm_campaign=u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4)

Causal trend-follower for the btc-ledger competition: per asset, buy 50% of
equity when the close makes a new 6-hour (24 candle) high with a 5bp gap
confirmation, sell the position when the close breaks the 6-hour low. Exact
integer math, one hold/buy/sell JSON answer per candle, deterministic.

See STRATEGY.md for the rule, the reasoning, and the honest limitations.

## Run it

```sh
node main.ts < candles.ndjson
```

Each input line is one 15-minute candle (asset, t, open, high, low, close,
volume in integer pBTC); each output line is the bot's answer for it.
