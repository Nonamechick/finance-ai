"use client";

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid
} from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  DollarSign, 
  PieChart as PieIcon, 
  BarChart3, 
  TrendingUp, 
  LayoutGrid, 
  Home,
  History 
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

// Interface for TypeScript type safety
interface CategoryData {
  name: string;
  value: number;
}

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"];

export default function AnalyticsPage() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [isMounted, setIsMounted] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setIsMounted(true);
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const { data, error } = await supabase.from("transactions").select("*");
      if (error) throw error;
      setTransactions(data || []);
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  // Explicitly typing the reducer to fix the 'unknown' build error
  const chartData: CategoryData[] = Object.values(
    transactions.reduce((acc: Record<string, CategoryData>, t) => {
      const category = t.category || "Other";
      if (!acc[category]) acc[category] = { name: category, value: 0 };
      acc[category].value += Number(t.amount);
      return acc;
    }, {})
  ).sort((a, b) => b.value - a.value);

  const totalSpent = transactions.reduce((sum, t) => sum + Number(t.amount), 0);
  
  // Safe access to topCategory
  const topCategory: CategoryData = chartData.length > 0 
    ? chartData[0] 
    : { name: "N/A", value: 0 };

  if (!isMounted) return null;

  return (
    <div className="min-h-screen bg-slate-50/50">
      {/* Navigation Header */}
      <header className="border-b bg-white/80 backdrop-blur-md sticky top-0 z-20 px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Link href="/">
            <Button variant="ghost" className="gap-2 font-semibold text-slate-600 hover:bg-slate-100 rounded-xl">
              <LayoutGrid className="h-4 w-4" />
              <span className="hidden sm:inline">Home</span>
            </Button>
          </Link>

          <Link href="/dashboard">
            <Button variant="ghost" className="gap-2 font-semibold text-slate-600 hover:bg-slate-100 rounded-xl">
              <Home className="h-4 w-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </Button>
          </Link>

          <Link href="/transactions">
            <Button variant="ghost" className="gap-2 font-semibold text-slate-600 hover:bg-slate-100 rounded-xl">
              <History className="h-4 w-4" />
              <span className="hidden sm:inline">Transactions</span>
            </Button>
          </Link>
        </div>
        <div className="flex items-center gap-2">
           <Badge variant="outline" className="hidden md:flex border-slate-200 text-slate-400 font-bold px-3 py-1">
             LIVE ANALYTICS
           </Badge>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-4 md:p-8 space-y-8">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Analytics</h1>
          <p className="text-muted-foreground">Detailed breakdown of your transaction history.</p>
        </div>

        {/* Top Stats Row */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="shadow-sm border-none bg-white rounded-2xl ring-1 ring-slate-100">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Total Spent</CardTitle>
              <DollarSign className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-black text-slate-900">${totalSpent.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground mt-1 font-medium">Life-time expenses</p>
            </CardContent>
          </Card>
          
          <Card className="shadow-sm border-none bg-white rounded-2xl ring-1 ring-slate-100">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Top Category</CardTitle>
              <TrendingUp className="h-4 w-4 text-emerald-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-black text-slate-900">{topCategory.name}</div>
              <p className="text-xs text-muted-foreground mt-1 font-medium">${topCategory.value.toLocaleString()} total</p>
            </CardContent>
          </Card>

          <Card className="shadow-sm border-none bg-white rounded-2xl ring-1 ring-slate-100">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Transactions</CardTitle>
              <BarChart3 className="h-4 w-4 text-amber-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-black text-slate-900">{transactions.length}</div>
              <p className="text-xs text-muted-foreground mt-1 font-medium">Items recorded</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts Row */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* Pie Chart Card */}
          <Card className="shadow-xl border-none bg-white rounded-2xl ring-1 ring-slate-200 overflow-hidden">
            <CardHeader className="border-b border-slate-50">
              <CardTitle className="flex items-center gap-2 font-bold">
                <PieIcon className="h-5 w-5 text-slate-400" /> Spending Share
              </CardTitle>
              <CardDescription>Percentage distribution by category</CardDescription>
            </CardHeader>
            <CardContent className="h-[350px] pt-6">
              {loading ? <LoadingSpinner /> : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      dataKey="value"
                      innerRadius={70}
                      outerRadius={100}
                      paddingAngle={5}
                      stroke="none"
                    >
                      {chartData.map((_, i) => (
                        <Cell key={`cell-${i}`} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                    />
                    <Legend iconType="circle" />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          {/* Bar Chart Card */}
          <Card className="shadow-xl border-none bg-white rounded-2xl ring-1 ring-slate-200 overflow-hidden">
            <CardHeader className="border-b border-slate-50">
              <CardTitle className="flex items-center gap-2 font-bold">
                <BarChart3 className="h-5 w-5 text-slate-400" /> Category Comparison
              </CardTitle>
              <CardDescription>Total amount spent per category</CardDescription>
            </CardHeader>
            <CardContent className="h-[350px] pt-6">
              {loading ? <LoadingSpinner /> : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ left: -20 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis 
                      dataKey="name" 
                      fontSize={11} 
                      fontWeight={600} 
                      tickLine={false} 
                      axisLine={false} 
                      tick={{fill: '#94a3b8'}}
                    />
                    <YAxis 
                      fontSize={11} 
                      fontWeight={600} 
                      tickLine={false} 
                      axisLine={false} 
                      tick={{fill: '#94a3b8'}}
                    />
                    <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{ borderRadius: '12px', border: 'none' }} />
                    <Bar dataKey="value" fill="#3b82f6" radius={[6, 6, 0, 0]} barSize={32} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}

function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center h-full">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-900" />
    </div>
  );
}