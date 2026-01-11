import { useEffect, useState, useMemo } from "react";
import { supabase } from "../lib/supabase";
import "../styles/reports.css";
import { useNavigate } from "react-router-dom";

// Color palette for date grouping
const COLORS = [
  "#22c55e",
  "#3b82f6",
  "#eab308",
  "#ec4899",
  "#a855f7",
  "#f97316",
  "#06b6d4",
];

export default function Reports() {
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  // Convert UTC → Local YYYY-MM-DD
  const getLocalDateKey = (utcDate) =>
    new Date(utcDate).toLocaleDateString("en-CA");

  const fetchData = async () => {
    setLoading(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setLoading(false);
      return;
    }

    // Fetch trades
    const { data: trades } = await supabase
      .from("trades")
      .select(`
        id,
        trade_date,
        created_at,
        type,
        inr_amount,
        rate,
        usdt_quantity,
        profit,
        note
      `)
      .eq("user_id", user.id);

    // Fetch bonuses
    const { data: bonuses } = await supabase
      .from("bonuses")
      .select(`
        id,
        bonus_date,
        created_at,
        amount,
        note
      `)
      .eq("user_id", user.id);

    // Normalize trades
    const tradeRows =
      trades?.map((t) => ({
        id: t.id,
        date: t.trade_date,
        created_at: t.created_at,
        rowType: "TRADE",
        type: t.type,
        inr: t.inr_amount,
        rate: t.rate,
        usdt: t.usdt_quantity,
        profit: t.profit,
        note: t.note,
      })) || [];

    // Normalize bonuses
    const bonusRows =
      bonuses?.map((b) => ({
        id: b.id,
        date: b.bonus_date,
        created_at: b.created_at,
        rowType: "BONUS",
        type: "BONUS",
        inr: b.amount,
        rate: "-",
        usdt: "-",
        profit: b.amount,
        note: b.note,
      })) || [];

    // Merge + sort by creation time (latest first)
    const merged = [...tradeRows, ...bonusRows].sort(
      (a, b) => new Date(b.created_at) - new Date(a.created_at)
    );

    // 🔥 Calculate running total profit (SELL + BONUS only)
    let runningTotal = 0;

    const withTotalProfit = merged.map((row) => {
      const isProfitRow =
        row.rowType === "BONUS" ||
        (row.rowType === "TRADE" && row.type === "SELL");

      if (isProfitRow) {
        runningTotal += Number(row.profit) || 0;
      }

      return {
        ...row,
        totalProfit: runningTotal,
      };
    });

    setRows(withTotalProfit);
    setLoading(false);
  };

  // Assign color per local date
  const dateColorMap = useMemo(() => {
    const map = {};
    let colorIndex = 0;

    rows.forEach((row) => {
      const localDate = getLocalDateKey(row.date);
      if (!map[localDate]) {
        map[localDate] = COLORS[colorIndex % COLORS.length];
        colorIndex++;
      }
    });

    return map;
  }, [rows]);

  return (
    <div className="reports-page">
      <div className="topbar">
        <h1>📊 Trade & Bonus Reports</h1>

        <div className="dashboard-actions">
          <button className="secondary-btn" onClick={() => navigate("/")}>
            ⬅ Back to Home
          </button>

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

      {loading ? (
        <p>Loading data...</p>
      ) : rows.length === 0 ? (
        <p>No records found</p>
      ) : (
        <div className="table-wrapper">
          <table className="reports-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>INR</th>
                <th>Rate</th>
                <th>USDT</th>
                <th>Profit</th>
                <th>Total Profit</th>
                <th>Note</th>
              </tr>
            </thead>

            <tbody>
              {rows.map((row) => {
                const localDate = getLocalDateKey(row.date);

                return (
                  <tr
                    key={`${row.rowType}-${row.id}`}
                    style={{
                      borderLeft: `6px solid ${dateColorMap[localDate]}`,
                    }}
                  >
                    <td>{localDate}</td>

                    <td>
                      {row.rowType === "BONUS" ? (
                        <span className="badge bonus">BONUS</span>
                      ) : (
                        <span
                          className={`badge ${
                            row.type === "BUY" ? "buy" : "sell"
                          }`}
                        >
                          {row.type}
                        </span>
                      )}
                    </td>

                    <td className="currency">₹{row.inr}</td>
                    <td>{row.rate}</td>
                    <td>{row.usdt}</td>

                    <td className={row.profit >= 0 ? "profit" : "loss"}>
                      ₹{row.profit}
                    </td>

                    <td className={row.totalProfit >= 0 ? "profit" : "loss"}>
                      ₹{row.totalProfit.toFixed(2)}
                    </td>

                    <td>{row.note || "-"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
