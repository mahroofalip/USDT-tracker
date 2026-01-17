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
  const [deleteError, setDeleteError] = useState("");
  const [trades, setTrades] = useState([]);
  const [bonuses, setBonuses] = useState([]);
  const [extras, setExtras] = useState([]);
  const [user, setUser] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteText, setDeleteText] = useState("");
  const [deleting, setDeleting] = useState(false);
  const deleteAllData = async () => {
    if (deleteText !== "DELETE") {
      setDeleteError("Please type DELETE exactly to confirm.");
      return;
    }

    setDeleteError("");
    setDeleting(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setDeleteError("User not authenticated.");
      setDeleting(false);
      return;
    }

    await Promise.all([
      supabase.from("trades").delete().eq("user_id", user.id),
      supabase.from("bonuses").delete().eq("user_id", user.id),
      supabase.from("extra_amounts").delete().eq("user_id", user.id),
    ]);

    // Reset state
    setTrades([]);
    setBonuses([]);
    setExtras([]);

    setDeleteText("");
    setDeleteError("");
    setShowDeleteConfirm(false);
    setDeleting(false);
  };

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

        <div className="dashboard-actions">
          <button
            className="dashboard-btn primary"
            onClick={() => navigate("/reports")}
          >
            View Trade Reports
          </button>

          <button onClick={()=> setShowDeleteConfirm (true)} className="dashboard-btn danger">Delete All Data</button>
          <button onClick={() => navigate("/graphs")} className="dashboard-btn secondary">📊 Analytics</button>
          <button
            className="dashboard-btn outline"
            onClick={async () => {
              await supabase.auth.signOut();
              navigate("/login");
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
              ₹ {Number(stats.netProfit.toFixed(1) || 0)}
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-label">Expense (Buy)</div>
            <div className="stat-value red">₹ {Number(stats.expense || 0)}</div>
          </div>

          <div className="stat-card">
            <div className="stat-label">Income (Sell + Extra)</div>
            <div className="stat-value green">₹ {stats.income.toFixed(1)}</div>
          </div>

          <div className="stat-card">
            <div className="stat-label">Turnover</div>
            <div className="stat-value blue">₹ {stats.turnover.toFixed(1)}</div>
          </div>

          <div className="stat-card">
            <div className="stat-label">Bonus</div>
            <div className="stat-value gold">₹ {stats.bonus.toFixed(1)}</div>
          </div>

          <div className="stat-card">
            <div className="stat-label">Extra Adjustment</div>
            <div
              className={`stat-value ${stats.extraKept >= 0 ? "green" : "red"}`}
            >
              ₹ {stats.extraKept.toFixed(1)}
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
      {showDeleteConfirm && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.75)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
          }}
        >
          <div className="card" style={{ maxWidth: 420, width: "100%" }}>
            <h2 style={{ color: "#ef4444" }}>⚠️ Delete All Data</h2>

            <p style={{ fontSize: 13, color: "#9ca3af", marginBottom: 12 }}>
              This action will permanently remove:
              <br />• All Trades
              <br />• All Bonuses
              <br />• All Extra Adjustments
            </p>

            <label style={{ fontSize: 12, marginBottom: 4, display: "block" }}>
              Type <strong style={{ color: "#ef4444" }}>DELETE</strong> to
              confirm
            </label>

            <input
              value={deleteText}
              onChange={(e) => {
                setDeleteText(e.target.value);
                setDeleteError("");
              }}
              placeholder="DELETE"
            />

            {deleteError && (
              <div
                style={{
                  marginTop: 6,
                  fontSize: 12,
                  color: "#ef4444",
                }}
              >
                {deleteError}
              </div>
            )}

            <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
              <button
                className="secondary-btn"
                onClick={() => {
                  setShowDeleteConfirm(false);
                  setDeleteText("");
                  setDeleteError("");
                }}
              >
                Cancel
              </button>

              <button
                onClick={deleteAllData}
                disabled={deleteText !== "DELETE" || deleting}
                style={{
                  background: deleteText === "DELETE" ? "#ef4444" : "#374151",
                  color: "white",
                  border: "none",
                  padding: "10px",
                  borderRadius: 6,
                  cursor: deleteText === "DELETE" ? "pointer" : "not-allowed",
                  opacity: deleting ? 0.7 : 1,
                }}
              >
                {deleting ? "Deleting..." : "Confirm Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
