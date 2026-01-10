import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import "../styles/reports.css";
import { useNavigate } from "react-router-dom";

export default function Reports() {
  const navigate = useNavigate();
  const [trades, setTrades] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTrades();
  }, []);

  const fetchTrades = async () => {
    setLoading(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("trades")
      .select(
        `
        id,
        trade_date,
        type,
        inr_amount,
        rate,
        usdt_quantity,
        profit,
        note
      `
      )
      .eq("user_id", user.id)
      .order("trade_date", { ascending: false });

    if (!error) {
      setTrades(data);
    }

    setLoading(false);
  };

  return (
    <div className="reports-page">
      <div className="topbar">
        <h1>📊 Trade Reports</h1>

        <div className="dashboard-actions">
       
          <button
         className="secondary-btn"
         onClick={() => navigate("/")}
         >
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
      {/* <h2></h2> */}

      {loading ? (
        <p>Loading trades...</p>
      ) : trades.length === 0 ? (
        <p>No trades found</p>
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
                <th>Note</th>
              </tr>
            </thead>

            <tbody>
  {trades.map((trade) => (
    <tr key={trade.id}>
      {/* DATE */}
      <td>{trade.trade_date}</td>

      {/* TYPE */}
      <td>
        <span className={`badge ${trade.type === "BUY" ? "buy" : "sell"}`}>
          {trade.type}
        </span>
      </td>

      {/* INR */}
      <td className="currency">₹{trade.inr_amount}</td>

      {/* RATE */}
      <td>{trade.rate}</td>

      {/* USDT */}
      <td>{trade.usdt_quantity}</td>

      {/* PROFIT */}
      <td className={trade.profit >= 0 ? "profit" : "loss"}>
        ₹{trade.profit}
      </td>

      {/* NOTE */}
      <td>{trade.note || "-"}</td>
    </tr>
  ))}
</tbody>
          </table>
        </div>
      )}
    </div>
  );
}
