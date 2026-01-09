export function calculateTrades(trades) {
  const buyTrades = trades.filter(t => t.type === "BUY");
  const sellTrades = trades.filter(t => t.type === "SELL");

  const totalBuy = buyTrades.reduce((sum, t) => sum + Number(t.inr_amount), 0);
  const totalSell = sellTrades.reduce((sum, t) => sum + Number(t.inr_amount), 0);

  return {
    totalBuy,
    totalSell,
    turnover: totalBuy + totalSell,
    tradeProfit: totalSell - totalBuy
  };
}

export function calculateBonus(bonuses) {
  return bonuses.reduce((sum, b) => sum + Number(b.amount), 0);
}

export function calculateExtra(extras) {
  const kept = extras
    .filter(e => e.status === "KEPT")
    .reduce((sum, e) => sum + Number(e.amount), 0);

  const returned = extras
    .filter(e => e.status === "RETURNED")
    .reduce((sum, e) => sum + Number(e.amount), 0);

  return { kept, returned };
}

export function calculateNet(trades, bonuses, extras) {
  const trade = calculateTrades(trades);
  const bonus = calculateBonus(bonuses);
  const extra = calculateExtra(extras);

  return {
    ...trade,
    bonus,
    extraKept: extra.kept,
    extraReturned: extra.returned,
    netProfit: trade.tradeProfit + bonus + extra.kept
  };
}
