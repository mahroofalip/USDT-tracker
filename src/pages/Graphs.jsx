import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  BarChart,
  Bar,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import "../styles/dashboard.css";
import { useNavigate } from "react-router-dom";

export default function Graphs() {
  const navigate = useNavigate();
  const [view, setView] = useState("daily"); // daily | weekly | monthly
  // const [dailyData, setDailyData] = useState([]);
  const [rawDailyData, setRawDailyData] = useState([]);
  const [dailyData, setDailyData] = useState([]);
  const [summary, setSummary] = useState({
    profit: 0,
    bonus: 0,
    extra: 0,
    buy: 0,
    sell: 0,
  });
  const aggregateData = (data, view) => {
    const map = {};

    data.forEach((d) => {
      let key = d.date;

      if (view === "weekly") {
        const dt = new Date(d.date);
        const week = Math.ceil(dt.getDate() / 7);
        key = `${dt.getFullYear()}-${dt.getMonth() + 1}-W${week}`;
      }

      if (view === "monthly") {
        const dt = new Date(d.date);
        key = `${dt.getFullYear()}-${dt.getMonth() + 1}`;
      }

      if (!map[key]) {
        map[key] = {
          date: key,
          buy: 0,
          sell: 0,
          profit: 0,
          turnover: 0,
        };
      }

      map[key].buy += d.buy;
      map[key].sell += d.sell;
      map[key].profit += d.profit;
      map[key].turnover += d.turnover;
    });

    return Object.values(map);
  };

  useEffect(() => {
    const load = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const [tradesRes, bonusRes, extraRes] = await Promise.all([
        supabase
          .from("trades")
          .select("trade_date, profit, inr_amount, type")
          .eq("user_id", user.id),
        supabase.from("bonuses").select("amount").eq("user_id", user.id),
        supabase
          .from("extra_amounts")
          .select("amount, status")
          .eq("user_id", user.id),
      ]);

      const map = {};
      let totalBuy = 0;
      let totalSell = 0;

      tradesRes.data.forEach((t) => {
        const date = t.trade_date.slice(0, 10);
        if (!map[date]) {
          map[date] = { date, buy: 0, sell: 0, profit: 0, turnover: 0 };
        }

        if (t.type === "BUY") {
          map[date].buy += Number(t.inr_amount || 0);
          totalBuy += Number(t.inr_amount || 0);
        }

        if (t.type === "SELL") {
          map[date].sell += Number(t.inr_amount || 0);
          map[date].profit += Number(t.profit || 0);
          totalSell += Number(t.inr_amount || 0);
        }

        map[date].turnover = map[date].buy + map[date].sell;
      });

      const bonus = bonusRes.data.reduce(
        (s, b) => s + Number(b.amount || 0),
        0
      );
      const extra = extraRes.data.reduce((s, e) => {
        const amt = Number(e.amount || 0);
        return e.status === "KEPT" ? s + amt : s - amt;
      }, 0);

      const profit = Object.values(map).reduce((s, d) => s + d.profit, 0);

      setSummary({ profit, bonus, extra, buy: totalBuy, sell: totalSell });
      // setDailyData(Object.values(map));
      const raw = Object.values(map);
      setRawDailyData(raw);
      setDailyData(raw);
    };

    load();
  }, []);
  useEffect(() => {
    if (!rawDailyData.length) return;
    setDailyData(aggregateData(rawDailyData, view));
  }, [view, rawDailyData]);

  const pieData = [
    { name: "Profit", value: summary.profit },
    { name: "Bonus", value: summary.bonus },
    { name: "Extra", value: summary.extra },
  ];

  const PIE_COLORS = ["#22c55e", "#facc15", "#38bdf8"];

  return (
    <div className="graphs-page">
      <div className="graphs-header">
        <h2>🛡 ANALYTICS COMMAND CENTER</h2>
         <button
         className="secondary-btn"
         onClick={() => navigate("/")}
         >
         ⬅ Back to Home
       </button>
      </div>

      <div className="graphs-grid">
        {/* LEFT: CHARTS */}
        <div className="graphs-main">
          <div className="card">
            <h3>PROFIT SIGNAL</h3>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={dailyData}>
                <CartesianGrid stroke="#020617" />
                <XAxis dataKey="date" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="profit"
                  stroke="#22c55e"
                  strokeWidth={3}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="card">
            <h3>BUY vs SELL FLOW</h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={dailyData}>
                <CartesianGrid stroke="#020617" />
                <XAxis dataKey="date" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <Tooltip />
                <Legend />
                <Bar dataKey="buy" fill="#ef4444" />
                <Bar dataKey="sell" fill="#38bdf8" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="card">
            <h3>TURNOVER</h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={dailyData}>
                <CartesianGrid stroke="#020617" />
                <XAxis dataKey="date" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <Tooltip />
                <Bar dataKey="turnover" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="card">
            <h3>REVENUE SPLIT</h3>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label
                >
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* RIGHT: PANELS */}
        <div className="graphs-side">
          <div className="card">
            <h3>SUMMARY</h3>
            <div className="mini-stats">
              <div className="mini-stat">
                <span>Total Buy</span>
                <strong className="red">₹ {summary.buy}</strong>
              </div>
              <div className="mini-stat">
                <span>Total Sell</span>
                <strong className="green">₹ {summary.sell}</strong>
              </div>
              <div className="mini-stat">
                <span>Net Profit</span>
                <strong className="green">₹ {summary.profit}</strong>
              </div>
              <div className="mini-stat">
                <span>Bonus</span>
                <strong className="gold">₹ {summary.bonus}</strong>
              </div>
            </div>
          </div>

          <div className="card">
            <h3>GRAPH SETTINGS</h3>
            <div className="settings-panel">
              <button
                onClick={() => setView("daily")}
                style={{ opacity: view === "daily" ? 1 : 0.5 }}
              >
                Daily View
              </button>

              <button
                onClick={() => setView("weekly")}
                style={{ opacity: view === "weekly" ? 1 : 0.5 }}
              >
                Weekly View
              </button>

              <button
                onClick={() => setView("monthly")}
                style={{ opacity: view === "monthly" ? 1 : 0.5 }}
              >
                Monthly View
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
