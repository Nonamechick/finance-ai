"use client";

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444"];

export default function AnalyticsPage() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    const { data, error } = await supabase.from("transactions").select("*");
    if (error) {
      console.error("Error fetching transactions:", error);
      return;
    }
    setTransactions(data || []);
  };

  // Memoize or calculate chart data
  const chartData = Object.values(
    transactions.reduce((acc: any, t) => {
      const category = t.category || "Uncategorized";
      if (!acc[category]) acc[category] = { name: category, value: 0 };
      acc[category].value += Number(t.amount);
      return acc;
    }, {})
  );

  // Prevent SSR "width 0" errors by not rendering the chart until mounted
  if (!isMounted) {
    return <div className="min-h-screen bg-gray-100 p-6">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-2xl font-bold mb-4">Analytics</h1>

        <div className="bg-white p-4 rounded-xl h-[400px] shadow-sm">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={120}
                  label
                >
                  {chartData.map((_, i) => (
                    <Cell 
                      key={`cell-${i}`} 
                      fill={COLORS[i % COLORS.length]} 
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-full text-gray-400">
              No transaction data available.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}