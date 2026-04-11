"use client";

import Link from "next/link";
import { 
  LayoutDashboard, 
  ReceiptText, 
  PieChart, 
  ArrowRight,
  Sparkles
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function WelcomePage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-64px)] p-6 space-y-12 max-w-5xl mx-auto">
      
      {/* Hero Section */}
      <div className="text-center space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-blue-600 text-xs font-bold uppercase tracking-wider mb-2">
          <Sparkles className="h-3 w-3" /> Smart Finance Manager
        </div>
        <h1 className="text-5xl md:text-6xl font-black tracking-tight text-slate-900">
          Welcome to <span className="text-blue-600">FinanceAI</span>
        </h1>
        <p className="text-lg text-slate-500 max-w-2xl mx-auto">
          Take control of your money. Track transactions, analyze spending habits, 
          and reach your financial goals all in one place.
        </p>
      </div>

      {/* Navigation Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
        
        <NavCard 
          href="/dashboard"
          title="Dashboard"
          description="View your net worth, recent activity, and quick summaries."
          icon={<LayoutDashboard className="h-8 w-8 text-blue-500" />}
          color="hover:border-blue-200"
        />

        <NavCard 
          href="/transactions"
          title="Transactions"
          description="Log new expenses or income and manage your history."
          icon={<ReceiptText className="h-8 w-8 text-emerald-500" />}
          color="hover:border-emerald-200"
        />

        <NavCard 
          href="/analytics"
          title="Analytics"
          description="Visual breakdowns of where your money is going."
          icon={<PieChart className="h-8 w-8 text-purple-500" />}
          color="hover:border-purple-200"
        />

      </div>

      {/* Quick Action Footer */}
      <div className="pt-8 text-center border-t border-slate-200 w-full">
        <p className="text-sm text-slate-400 font-medium">
          Ready to get started? Head over to the <Link href="/transactions" className="text-blue-600 hover:underline">Transactions</Link> page to add your first record.
        </p>
      </div>
    </div>
  );
}

// Custom Navigation Card Component
function NavCard({ href, title, description, icon, color }: any) {
  return (
    <Link href={href} className="group">
      <Card className={`h-full transition-all duration-300 border-2 border-transparent shadow-xl shadow-slate-200/50 hover:shadow-2xl hover:-translate-y-1 bg-white rounded-3xl overflow-hidden ${color}`}>
        <CardContent className="p-8 space-y-6">
          <div className="p-4 bg-slate-50 rounded-2xl w-fit group-hover:scale-110 transition-transform duration-300">
            {icon}
          </div>
          <div className="space-y-2">
            <CardTitle className="text-2xl font-bold text-slate-900 flex items-center justify-between">
              {title}
              <ArrowRight className="h-5 w-5 opacity-0 -translate-x-4 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-slate-300" />
            </CardTitle>
            <CardDescription className="text-slate-500 leading-relaxed">
              {description}
            </CardDescription>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}