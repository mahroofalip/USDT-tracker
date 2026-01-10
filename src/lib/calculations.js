// =====================
// TRADES
// =====================
export function calculateTrades(trades) {
  const buyTrades = trades.filter(t => t.type === "BUY");
  const sellTrades = trades.filter(t => t.type === "SELL");

  // 💸 Money spent
  const expense = buyTrades.reduce(
    (sum, t) => sum + Number(t.inr_amount || 0),
    0
  );

  // 💰 Money received from sells
  const sellIncome = sellTrades.reduce(
    (sum, t) => sum + Number(t.inr_amount || 0),
    0
  );

  // 📈 Pure trading profit
  const tradeProfit = sellTrades.reduce(
    (sum, t) => sum + Number(t.profit || 0),
    0
  );

  return {
    expense,
    sellIncome,
    tradeProfit,
    turnover: expense + sellIncome,
  };
}

// =====================
// BONUS
// =====================
export function calculateBonus(bonuses) {
  return bonuses.reduce(
    (sum, b) => sum + Number(b.amount || 0),
    0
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

  return balance;
}

// =====================
// NET
// =====================
export function calculateNet(trades, bonuses, extras) {
  const trade = calculateTrades(trades);
  const bonus = calculateBonus(bonuses);
  const extra = calculateExtra(extras);

  const netProfit = Number(trade.tradeProfit || 0) + Number(bonus || 0);
   console.log(trade, ";;;;;;;;;;;;;;;;;;;;");
   
  return {
    expense: trade.expense || 0,
    income: trade.sellIncome + bonus + extra,
    turnover: trade.turnover + extra + bonus|| 0,
    profit: trade.tradeProfit || 0,
    bonus: bonus || 0,
    extraKept: extra || 0,
    // ✅ ALWAYS A NUMBER
    netProfit,
  };
}

