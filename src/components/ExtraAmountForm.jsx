import { useState } from "react";
import { supabase } from "../lib/supabase";

export default function ExtraAmountForm({ onSaved }) {
  const [amount, setAmount] = useState("");
  const [status, setStatus] = useState("KEPT");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);

  const saveExtra = async () => {
    if (!amount || Number(amount) <= 0) {
      alert("Enter a valid amount");
      return;
    }

    setLoading(true);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      alert("Not logged in");
      setLoading(false);
      return;
    }

    // ✅ CORRECT INSERT (with returned row)
    const { data, error } = await supabase
      .from("extra_amounts")
      .insert({
        user_id: user.id,
        amount: Number(amount),
        status, // KEPT / RETURNED
        note,
        created_at: new Date(),
      })
      .select()
      .single();

    setLoading(false);

    if (error) {
      alert(error.message);
      return;
    }

    // Reset form
    setAmount("");
    setStatus("KEPT");
    setNote("");

    // ✅ INSTANT DASHBOARD UPDATE
    onSaved && onSaved(data);
  };

  return (
    <div className="card">
      {/* <h2>Extra Amount / Adjustment</h2> */}

      <input
        className="input"
        type="number"
        placeholder="Amount (₹)"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
      />

      <select
        className="input"
        value={status}
        onChange={(e) => setStatus(e.target.value)}
      >
        <option value="KEPT">Kept In Account</option>
        <option value="RETURNED">Adjusted In Account</option>
      </select>

      <input
        className="input"
        placeholder="Note (optional)"
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />

      <button
        className="primary-btn"
        onClick={saveExtra}
        disabled={loading}
      >
        {loading ? "Saving..." : "Save Extra Amount"}
      </button>
    </div>
  );
}
