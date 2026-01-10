import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { calculateNet } from "../lib/calculations";
import TradeForm from "./TradeForm";
import BonusForm from "./BonusForm";
import ExtraAmountForm from "./ExtraAmountForm";
import "../styles/dashboard.css";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const navigate = useNavigate();
  const [trades, setTrades] = useState([]);
  const [bonuses, setBonuses] = useState([]);
  const [extras, setExtras] = useState([]);
  const [user, setUser] = useState(null);

  // =========================
  // LOAD DATA (USER-SCOPED)
  // =========================
  const loadData = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;
    setUser(user);

    const [t, b, e] = await Promise.all([
      supabase.from("trades").select("*").eq("user_id", user.id),
      supabase.from("bonuses").select("*").eq("user_id", user.id),
      supabase.from("extra_amounts").select("*").eq("user_id", user.id),
    ]);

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

         <div style={{ display: "flex", gap: "10px" }}>
    <button
      className="secondary-btn"
      onClick={() => navigate("/graphs")}
    >
      📊 Analytics
    </button>

    <button
      className="logout-btn"
      onClick={async () => {
        await supabase.auth.signOut();
        window.location.reload();
      }}
    >
      Logout
    </button>
  </div>
      </div>

      {/* CONTENT */}
      <div className="dashboard-content">
        {/* STATS */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-label">Net Profit</div>

            <div
              className={`stat-value ${stats.netProfit >= 0 ? "green" : "red"}`}
            >
              ₹ {Number(stats.netProfit || 0)}
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-label">Expense (Buy)</div>
            <div className="stat-value red">₹ {Number(stats.expense || 0)}</div>
          </div>

          <div className="stat-card">
            <div className="stat-label">Income (Sell + Extra)</div>
            <div className="stat-value green">₹ {stats.income}</div>
          </div>

          <div className="stat-card">
            <div className="stat-label">Turnover</div>
            <div className="stat-value blue">₹ {stats.turnover}</div>
          </div>

          <div className="stat-card">
            <div className="stat-label">Bonus</div>
            <div className="stat-value gold">₹ {stats.bonus}</div>
          </div>

          <div className="stat-card">
            <div className="stat-label">Extra Adjustment</div>
            <div
              className={`stat-value ${stats.extraKept >= 0 ? "green" : "red"}`}
            >
              ₹ {stats.extraKept}
            </div>
          </div>

          <div className="stat-card">
          <div className="stat-label">Analytics</div>
          <Link to="/graphs" className="stat-value blue">
           Open Graphs →
          </Link>
          </div>

        </div>

        {/* FORMS */}
        <div className="form-grid">
          <div className="card">
            <h2>Add Trade</h2>
            <TradeForm onSaved={loadData} />
          </div>

          <div className="card">
            {/* <h2>Add Bonus</h2> */}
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
