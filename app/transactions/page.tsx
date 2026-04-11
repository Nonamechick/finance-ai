"use client";

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    fetchTransactions();
  }, [filter]);

  const fetchTransactions = async () => {
    let query = supabase
      .from("transactions")
      .select("*")
      .order("created_at", { ascending: false });

    if (filter !== "all") {
      query = query.eq("type", filter);
    }

    const { data } = await query;
    setTransactions(data || []);
  };

  const handleDelete = async (id: string) => {
    await supabase.from("transactions").delete().eq("id", id);
    fetchTransactions();
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-5xl mx-auto">

        <h1 className="text-2xl font-bold mb-4">Transactions</h1>

        {/* FILTER */}
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="mb-4 p-2 border rounded"
        >
          <option value="all">All</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>

        {/* LIST */}
        <div className="bg-white rounded-xl p-4">
          {transactions.map(t => (
            <div key={t.id} className="flex justify-between border-b py-2">
              <div>
                <p>{t.category}</p>
                <p className="text-sm text-gray-500">{t.note}</p>
              </div>

              <div className="flex gap-3">
                <span>{t.amount}</span>
                <button
                  onClick={() => handleDelete(t.id)}
                  className="text-red-500"
                >
                  delete
                </button>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}