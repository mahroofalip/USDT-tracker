import { useState } from "react";
import { supabase } from "../lib/supabase";

export default function BonusForm({  onSaved }) {
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");

  const saveBonus = async () => {
    if (!amount) return alert("Enter bonus amount");
const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return alert("Not logged in");
    await supabase.from("bonuses").insert({
      user_id: user.id,
      bonus_date: new Date(),
      amount,
      note
    });

    setAmount("");
    setNote("");
    onSaved();
  };

  return (
    <div className="bg-yellow-50 p-4 rounded shadow">
      <h2 className="font-bold mb-2 text-yellow-700">Add Bonus</h2>

      <input className="border p-2 mb-2 w-full"
        placeholder="Bonus Amount"
        value={amount}
        onChange={e => setAmount(e.target.value)}
      />

      <input className="border p-2 mb-2 w-full"
        placeholder="Note"
        value={note}
        onChange={e => setNote(e.target.value)}
      />

      <button
        onClick={saveBonus}
        className="bg-yellow-600 text-white w-full py-2 rounded"
      >
        Save Bonus
      </button>
    </div>
  );
}
