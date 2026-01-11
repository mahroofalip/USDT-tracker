import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";

export default function TradeForm({ onSaved }) {
  const [type, setType] = useState("BUY");
  const [inr, setInr] = useState("");
  const [rate, setRate] = useState("");
  const [usdt, setUsdt] = useState("");
  const [avgBuyRate, setAvgBuyRate] = useState(0);
  const [profit, setProfit] = useState(0);
  const [note, setNote] = useState("");

  // =========================
  // LOAD AVG BUY RATE
  // =========================
  useEffect(() => {
    const loadAvgBuy = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from("trades")
        .select("inr_amount, usdt_quantity")
        .eq("type", "BUY")
        .eq("user_id", user.id);

      if (!data || data.length === 0) {
        setAvgBuyRate(0);
        return;
      }

      const totalInr = data.reduce((s, b) => s + Number(b.inr_amount), 0);
      const totalUsdt = data.reduce((s, b) => s + Number(b.usdt_quantity), 0);

      setAvgBuyRate(totalUsdt ? totalInr / totalUsdt : 0);
    };

    loadAvgBuy();
  }, []);

  // =========================
  // LIVE CALCULATION
  // =========================
  useEffect(() => {
    if (!rate) return;

    if (type === "BUY") {
      setUsdt(inr ? (Number(inr) / Number(rate)).toFixed(4) : "");
      setProfit(0);
    }

    if (type === "SELL") {
      setInr(usdt ? (Number(usdt) * Number(rate)).toFixed(2) : "");

      if (avgBuyRate > 0 && usdt) {
        setProfit(((Number(rate) - avgBuyRate) * Number(usdt)).toFixed(2));
      } else {
        setProfit(0);
      }
    }
  }, [type, inr, rate, usdt, avgBuyRate]);

  // =========================
  // SAVE TRADE (UTC SAFE)
  // =========================
  const saveTrade = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      alert("Not logged in");
      return;
    }

    // Always store UTC timestamp (BEST PRACTICE)
    const istDate = new Date().toLocaleDateString("en-CA", {
     timeZone: "Asia/Kolkata",
    });

    //  alert(istDate);
    const { error } = await supabase.from("trades").insert({
      user_id: user.id,
      type,
      inr_amount: Number(inr),
      rate: Number(rate),
      usdt_quantity: Number(usdt),
      profit: type === "SELL" && avgBuyRate > 0 ? Number(profit) : 0,
      note,
      trade_date: istDate, // 🔑 UTC timestamp
    });

    if (error) {
      alert(error.message);
      return;
    }

    // Reset form
    setInr("");
    setRate("");
    setUsdt("");
    setProfit(0);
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

          {avgBuyRate > 0 ? (
            <div style={{ color: profit >= 0 ? "#22c55e" : "#ef4444" }}>
              Profit: ₹ {profit}
            </div>
          ) : (
            <div style={{ color: "#facc15" }}>
              Profit: N/A (no BUY history)
            </div>
          )}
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
