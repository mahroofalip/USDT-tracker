import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { calculateNet } from "../lib/calculations";
import TradeForm from "./TradeForm";
import BonusForm from "./BonusForm";
import ExtraAmountForm from "./ExtraAmountForm";
import "../styles/dashboard.css";

export default function Dashboard() {
  const [trades, setTrades] = useState([]);
  const [bonuses, setBonuses] = useState([]);
  const [extras, setExtras] = useState([]);

  const loadData = async () => {
    const t = await supabase.from("trades").select("*");
    const b = await supabase.from("bonuses").select("*");
    const e = await supabase.from("extra_amounts").select("*");

    setTrades(t.data || []);
    setBonuses(b.data || []);
    setExtras(e.data || []);
  };

  useEffect(() => {
    loadData();
  }, []);

  const stats = calculateNet(trades, bonuses, extras);

  return (
    <div className="dashboard-page">
      {/* TOP BAR */}
      <div className="topbar">
        <h1>USDT Profit Tracker</h1>
        <button
          className="logout-btn"
          onClick={() => supabase.auth.signOut()}
        >
          Logout
        </button>
      </div>

      {/* CONTENT */}
      <div className="dashboard-content">

        {/* STATS */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-label">Net Profit</div>
            <div className={`stat-value ${stats.netProfit >= 0 ? "green" : "red"}`}>
              ₹ {stats.netProfit}
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-label">Turnover</div>
            <div className="stat-value blue">
              ₹ {stats.turnover}
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-label">Bonus</div>
            <div className="stat-value gold">
              ₹ {stats.bonus}
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-label">Extra (Kept)</div>
            <div className="stat-value green">
              ₹ {stats.extraKept}
            </div>
          </div>
        </div>

        {/* FORMS */}
        <div className="form-grid">
          <div className="card">
            <h2>Add Trade</h2>
            <TradeForm onSaved={loadData} />
          </div>

          <div className="card">
            <h2>Add Bonus</h2>
            <BonusForm onSaved={loadData} />
          </div>

          <div className="card">
            <h2>Extra Amount / Adjustment</h2>
            <ExtraAmountForm onSaved={loadData} />
          </div>
        </div>

      </div>
    </div>
  );
}
