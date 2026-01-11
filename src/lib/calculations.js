// =====================
// HELPERS
// =====================
const round = (value, decimals = 2) =>
  Number(Number(value || 0).toFixed(decimals));

// =====================
// TRADES
// =====================
export function calculateTrades(trades) {
  const buyTrades = trades.filter(t => t.type === "BUY");
  const sellTrades = trades.filter(t => t.type === "SELL");

  // 💸 Money spent
  const expense = round(
    buyTrades.reduce((sum, t) => sum + Number(t.inr_amount || 0), 0)
  );

  // 💰 Money received from sells
  const sellIncome = round(
    sellTrades.reduce((sum, t) => sum + Number(t.inr_amount || 0), 0)
  );

  // 📈 Pure trading profit
  const tradeProfit = round(sellIncome - expense);

  return {
    expense,
    sellIncome,
    tradeProfit,
    turnover: round(expense + sellIncome),
  };
}

// =====================
// BONUS
// =====================
export function calculateBonus(bonuses) {
  return round(
    bonuses.reduce((sum, b) => sum + Number(b.amount || 0), 0)
  );
}

// =====================
// EXTRA
// =====================
export function calculateExtra(extras) {
  let balance = 0;

  extras.forEach(e => {
    const amt = Number(e.amount || 0);
    if (e.status === "KEPT") balance += amt;
    if (e.status === "RETURNED") balance -= amt;
  });

  return round(balance);
}

// =====================
// NET
// =====================
export function calculateNet(trades, bonuses, extras) {
  const trade = calculateTrades(trades);
  const bonus = calculateBonus(bonuses);
  const extra = calculateExtra(extras);

  const income = round(trade.sellIncome + bonus + extra);
  const turnover = round(trade.turnover + bonus + extra);
  const netProfit = round(trade.tradeProfit + bonus + extra);

  return {
    expense: trade.expense,
    income,
    turnover,
    profit: trade.tradeProfit -extra,
    bonus,
    extraKept: extra,
    netProfit, // ✅ always rounded number
  };
}
