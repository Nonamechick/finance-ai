"use client";

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

export default function Dashboard() {
  const [transactions, setTransactions] = useState<any[]>([]);

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    const { data } = await supabase
      .from("transactions")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(5);

    setTransactions(data || []);
  };

  const income = transactions
    .filter(t => t.type === "income")
    .reduce((a, b) => a + Number(b.amount), 0);

  const expense = transactions
    .filter(t => t.type === "expense")
    .reduce((a, b) => a + Number(b.amount), 0);

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-5xl mx-auto space-y-6">

        <h1 className="text-2xl font-bold">Overview</h1>

        {/* KPIs */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white p-4 rounded-xl">
            Income: {income}
          </div>
          <div className="bg-white p-4 rounded-xl">
            Expense: {expense}
          </div>
          <div className="bg-white p-4 rounded-xl">
            Net: {income - expense}
          </div>
        </div>

        {/* Recent */}
        <div className="bg-white p-4 rounded-xl">
          <h2 className="font-semibold mb-3">Recent Transactions</h2>

          {transactions.map(t => (
            <div key={t.id} className="flex justify-between border-b py-2">
              <span>{t.category}</span>
              <span>{t.amount}</span>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}