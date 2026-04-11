"use client";

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  ArrowUpCircle, ArrowDownCircle, Wallet, History, 
  BarChart3, Plus, Tag, CreditCard, LayoutGrid // Added LayoutGrid
} from "lucide-react";
import Link from "next/link";

export default function Dashboard() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [stats, setStats] = useState({ income: 0, expense: 0 });
  const [loading, setLoading] = useState(true);

  // Form States
  const [amount, setAmount] = useState("");
  const [customType, setCustomType] = useState("");
  const [category, setCategory] = useState("");
  const [note, setNote] = useState("");

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    const { data: recent } = await supabase
      .from("transactions")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(5);
    
    const { data: all } = await supabase.from("transactions").select("amount, type");

    const totals = (all || []).reduce((acc, t) => {
      if (t.type === "income") acc.income += Number(t.amount);
      else acc.expense += Number(t.amount);
      return acc;
    }, { income: 0, expense: 0 });

    setTransactions(recent || []);
    setStats(totals);
    setLoading(false);
  };

  const handleAdd = async () => {
    if (!amount || !category || !customType) return alert("Required: Amount, Category, and Type");
    
    const { error } = await supabase.from("transactions").insert({
      amount: Number(amount), 
      type: customType.toLowerCase(),
      category, 
      note, 
      created_at: new Date().toISOString(),
    });

    if (!error) {
      setAmount(""); setCustomType(""); setCategory(""); setNote("");
      fetchDashboardData();
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header with Nav Links */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">Dashboard</h1>
            <p className="text-muted-foreground">Quickly manage your finances.</p>
          </div>
          
          <div className="flex items-center gap-2">
            {/* New Link to / */}
            <Link href="/">
              <Button variant="ghost" className="gap-2 font-semibold text-slate-600 hover:bg-white rounded-xl">
                <LayoutGrid className="h-4 w-4" />
                <span className="hidden sm:inline">Home</span>
              </Button>
            </Link>

            <Link href="/transactions">
              <Button variant="outline" size="sm" className="bg-white shadow-sm border-slate-200 rounded-xl px-4">
                <History className="mr-2 h-4 w-4" /> All Transactions
              </Button>
            </Link>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard title="Total Income" amount={stats.income} type="income" icon={<ArrowUpCircle className="h-5 w-5 text-emerald-500" />} />
          <StatCard title="Total Expenses" amount={stats.expense} type="expense" icon={<ArrowDownCircle className="h-5 w-5 text-rose-500" />} />
          <StatCard title="Net Balance" amount={stats.income - stats.expense} type="net" icon={<Wallet className="h-5 w-5 text-slate-400" />} isDark />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT: Quick Add Form */}
          <aside className="lg:col-span-4">
            <Card className="border-none shadow-xl bg-white ring-1 ring-slate-200 sticky top-8 rounded-2xl">
              <CardHeader>
                <CardTitle className="text-lg font-bold flex items-center gap-2">
                  <Plus className="h-5 w-5 text-blue-500" /> Quick Add
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase text-slate-400 ml-1">Amount</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-medium">$</span>
                    <Input type="number" placeholder="0.00" value={amount} onChange={(e) => setAmount(e.target.value)} className="pl-7 bg-slate-50 border-slate-200 h-10 rounded-lg" />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase text-slate-400 ml-1">Type</label>
                  <Input placeholder="e.g. Salary, Food" value={customType} onChange={(e) => setCustomType(e.target.value)} className="bg-slate-50 border-slate-200 h-10 rounded-lg" />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase text-slate-400 ml-1">Category</label>
                  <Input placeholder="e.g. Work, Entertainment" value={category} onChange={(e) => setCategory(e.target.value)} className="bg-slate-50 border-slate-200 h-10 rounded-lg" />
                </div>

                <Button className="w-full bg-slate-900 hover:bg-slate-800 text-white h-10 mt-2 rounded-lg shadow-lg shadow-slate-200" onClick={handleAdd}>
                  Save Entry
                </Button>
              </CardContent>
            </Card>
          </aside>

          {/* RIGHT: Recent Activity */}
          <section className="lg:col-span-8">
            <Card className="border-none shadow-md bg-white min-h-[400px] rounded-2xl overflow-hidden">
              <CardHeader className="flex flex-row items-center justify-between border-b border-slate-50">
                <CardTitle className="flex items-center gap-2 font-bold text-lg text-slate-800">
                  <History className="h-5 w-5 text-slate-400" /> Recent Activity
                </CardTitle>
                <Link href="/analytics">
                  <Button variant="ghost" size="sm" className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 font-bold">
                    View Analytics <BarChart3 className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </CardHeader>
              <CardContent className="p-0">
                {loading ? (
                  <div className="flex justify-center py-20 text-muted-foreground animate-pulse">Syncing...</div>
                ) : transactions.length === 0 ? (
                  <div className="text-center py-20 text-muted-foreground italic">No data found.</div>
                ) : (
                  transactions.map((t) => (
                    <div key={t.id} className="flex items-center justify-between p-5 hover:bg-slate-50 transition-colors border-b last:border-0 border-slate-100">
                      <div className="flex flex-col">
                        <span className="font-bold capitalize text-slate-900">{t.category}</span>
                        <span className="text-[11px] text-slate-400 font-medium">{new Date(t.created_at).toLocaleDateString()} • {t.note || "No note"}</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <Badge variant="secondary" className="bg-slate-100 text-slate-500 border-none uppercase text-[9px] px-2 font-black tracking-tighter">
                          {t.type}
                        </Badge>
                        <span className={`font-black text-sm tabular-nums ${t.type === "income" ? "text-emerald-600" : "text-slate-900"}`}>
                          {t.type === "income" ? "+" : "-"}${Number(t.amount).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </section>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, amount, icon, isDark = false, type }: any) {
  return (
    <Card className={`border-none shadow-md rounded-2xl ${isDark ? "bg-slate-900 text-white shadow-slate-300" : "bg-white"}`}>
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className={`text-xs font-bold uppercase tracking-wider ${isDark ? "text-slate-400" : "text-slate-500"}`}>{title}</CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        <div className={`text-2xl font-black tabular-nums ${!isDark && type === 'income' ? 'text-emerald-600' : !isDark && type === 'expense' ? 'text-rose-600' : ''}`}>
          {amount < 0 ? '-' : ''}${Math.abs(amount).toLocaleString()}
        </div>
      </CardContent>
    </Card>
  );
}