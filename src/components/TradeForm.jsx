import { useState, useEffect, use } from "react";
import { supabase } from "../lib/supabase";

export default function TradeForm({ onSaved }) {
  const [type, setType] = useState("BUY");
  const [inr, setInr] = useState("");
  const [rate, setRate] = useState("");
  const [usdt, setUsdt] = useState("");
  const [avgBuyRate, setAvgBuyRate] = useState(0);
  const [profit, setProfit] = useState(0);
  const [note, setNote] = useState("");

  // Load average buy rate
  useEffect(() => {
    const loadAvgBuy = async () => {
      const { data: buys } = await supabase
        .from("trades")
        .select("inr_amount, usdt_quantity")
        .eq("type", "BUY");

      if (!buys || buys.length === 0) return;

      const totalInr = buys.reduce((s, b) => s + Number(b.inr_amount), 0);
      const totalUsdt = buys.reduce((s, b) => s + Number(b.usdt_quantity), 0);

      setAvgBuyRate(totalInr / totalUsdt);
    };

    loadAvgBuy();
  }, []);

  // Calculations
  useEffect(() => {
    if (type === "BUY") {
      setUsdt(inr && rate ? (inr / rate).toFixed(4) : "");
      setProfit(0);
    } else {
      setInr(usdt && rate ? (usdt * rate).toFixed(2) : "");
      setProfit(
        usdt && rate
          ? ((rate - avgBuyRate) * usdt).toFixed(2)
          : 0
      );
    }
  }, [type, inr, rate, usdt, avgBuyRate]);

  const saveTrade = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    console.log(user);
    
    if (!user) return alert("Not logged in");

    await supabase.from("trades").insert({
      user_id: user.id,
      type,
      inr_amount: inr,
      rate,
      usdt_quantity: usdt,
      profit: type === "SELL" ? profit : 0,
      note,
      trade_date: new Date(),
    });

    setInr("");
    setRate("");
    setUsdt("");
    setNote("");
    onSaved && onSaved();
  };

  return (
    <>
      <select value={type} onChange={(e) => setType(e.target.value)}>
        <option value="BUY">BUY</option>
        <option value="SELL">SELL</option>
      </select>

      {type === "BUY" ? (
        <input
          placeholder="INR Amount"
          value={inr}
          onChange={(e) => setInr(e.target.value)}
        />
      ) : (
        <input
          placeholder="USDT Quantity"
          value={usdt}
          onChange={(e) => setUsdt(e.target.value)}
        />
      )}

      <input
        placeholder="Rate (₹ per USDT)"
        value={rate}
        onChange={(e) => setRate(e.target.value)}
      />

      {type === "BUY" && <div>USDT: {usdt}</div>}
      {type === "SELL" && (
        <>
          <div>INR Received: ₹ {inr}</div>
          <div style={{ color: profit >= 0 ? "#22c55e" : "#ef4444" }}>
            Profit: ₹ {profit}
          </div>
        </>
      )}

      <input
        placeholder="Note (optional)"
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />
      <button onClick={saveTrade}>Save Trade</button>
    </>
  );
}
