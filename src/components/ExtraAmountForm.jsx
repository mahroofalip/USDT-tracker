import { useState } from "react";
import { supabase } from "../lib/supabase";

export default function ExtraAmountForm({ user, onSaved }) {
  const [amount, setAmount] = useState("");
  const [type, setType] = useState("EXCESS");
  const [status, setStatus] = useState("KEPT");
  const [note, setNote] = useState("");

  const saveExtra = async () => {
    if (!amount) return alert("Enter amount");

    await supabase.from("extra_amounts").insert({
      user_id: user.id,
      entry_date: new Date(),
      amount,
      type,
      status,
      note
    });

    setAmount("");
    setNote("");
    onSaved();
  };

  return (
    <div className="bg-blue-50 p-4 rounded shadow">
      <h2 className="font-bold mb-2 text-blue-700">Extra Amount / Adjustment</h2>

      <input className="border p-2 mb-2 w-full"
        placeholder="Amount"
        value={amount}
        onChange={e => setAmount(e.target.value)}
      />

      <select className="border p-2 mb-2 w-full" onChange={e => setType(e.target.value)}>
        <option value="EXCESS">Excess Received</option>
        <option value="ADJUSTMENT">Adjustment</option>
        <option value="REFUND">Refund</option>
      </select>

      <select className="border p-2 mb-2 w-full" onChange={e => setStatus(e.target.value)}>
        <option value="KEPT">Kept</option>
        <option value="RETURNED">Returned</option>
      </select>

      <input className="border p-2 mb-2 w-full"
        placeholder="Note"
        value={note}
        onChange={e => setNote(e.target.value)}
      />

      <button
        onClick={saveExtra}
        className="bg-blue-600 text-white w-full py-2 rounded"
      >
        Save Extra Amount
      </button>
    </div>
  );
}
