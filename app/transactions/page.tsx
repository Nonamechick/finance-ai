"use client";

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import Link from "next/link";
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from "@/components/ui/table";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger 
} from "@/components/ui/dialog";
import { Trash2, Home, Search, Edit2, BarChart3, LayoutGrid } from "lucide-react";

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterSearch, setFilterSearch] = useState("");
  
  // Modal & Edit State
  const [isOpen, setIsOpen] = useState(false);
  const [editForm, setEditForm] = useState<any>({ id: "", amount: 0, category: "", type: "", note: "" });

  useEffect(() => {
    fetchTransactions();
  }, [filterSearch]);

  const fetchTransactions = async () => {
    setLoading(true);
    let query = supabase.from("transactions").select("*").order("created_at", { ascending: false });
    if (filterSearch) {
      query = query.or(`category.ilike.%${filterSearch}%,type.ilike.%${filterSearch}%,note.ilike.%${filterSearch}%`);
    }
    const { data } = await query;
    setTransactions(data || []);
    setLoading(false);
  };

  const handleEditClick = (t: any) => {
    setEditForm({ ...t });
    setIsOpen(true);
  };

  const handleUpdate = async () => {
    const { error } = await supabase
      .from("transactions")
      .update({
        amount: Number(editForm.amount),
        category: editForm.category,
        type: editForm.type.toLowerCase(),
        note: editForm.note
      })
      .eq("id", editForm.id);

    if (!error) {
      setIsOpen(false);
      fetchTransactions();
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this record?")) return;
    await supabase.from("transactions").delete().eq("id", id);
    fetchTransactions();
  };

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col font-sans">
<header className="border-b bg-white/80 backdrop-blur-md sticky top-0 z-20 px-6 h-16 flex items-center justify-between">
  <div className="flex items-center gap-2">
    {/* Link to Root (Landing/Main Home) */}
    <Link href="/">
      <Button variant="ghost" className="gap-2 font-semibold text-slate-600 hover:bg-slate-100 rounded-xl">
        <LayoutGrid className="h-4 w-4" />
        <span className="hidden sm:inline">Home</span>
      </Button>
    </Link>

    {/* Link to Dashboard */}
    <Link href="/dashboard">
      <Button variant="ghost" className="gap-2 font-semibold text-slate-600 hover:bg-slate-100 rounded-xl">
        <Home className="h-4 w-4" />
        <span className="hidden sm:inline">Dashboard</span>
      </Button>
    </Link>

    {/* Link to Analytics */}
    <Link href="/analytics">
      <Button variant="ghost" className="gap-2 font-semibold text-slate-600 hover:bg-slate-100 rounded-xl">
        <BarChart3 className="h-4 w-4" />
        <span className="hidden sm:inline">Analytics</span>
      </Button>
    </Link>
  </div>

  <h1 className="text-sm font-bold text-slate-400 uppercase tracking-widest hidden lg:block">
    Transaction 
  </h1>
</header>

      <main className="max-w-6xl mx-auto px-4 md:px-8 py-8 w-full space-y-6">
        <div className="relative w-full md:max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input 
            placeholder="Search records..." 
            value={filterSearch} 
            onChange={(e) => setFilterSearch(e.target.value)} 
            className="pl-10 bg-white border-slate-200 h-11" 
          />
        </div>

        <Card className="border-none shadow-xl bg-white ring-1 ring-slate-200 overflow-hidden rounded-2xl">
          <Table>
            <TableHeader className="bg-slate-50/50">
              <TableRow className="border-slate-100">
                <TableHead className="font-bold py-5 px-6">Category & Note</TableHead>
                <TableHead className="font-bold">Type</TableHead>
                <TableHead className="text-right font-bold px-6">Amount</TableHead>
                <TableHead className="w-[100px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.map((t) => (
                <TableRow key={t.id} className="group border-slate-100">
                  <TableCell className="py-5 px-6">
                    <div className="flex flex-col">
                      <span className="font-bold text-slate-800 capitalize">{t.category}</span>
                      <span className="text-xs text-slate-400 truncate max-w-[200px]">{t.note || "—"}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="bg-slate-100 text-slate-500 uppercase text-[10px] font-bold">{t.type}</Badge>
                  </TableCell>
                  <TableCell className={`text-right font-black px-6 tabular-nums ${t.type === 'income' ? 'text-emerald-600' : 'text-slate-900'}`}>
                    ${Number(t.amount).toLocaleString()}
                  </TableCell>
                  <TableCell className="pr-6">
                    <div className="flex gap-1 justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button onClick={() => handleEditClick(t)} size="icon" variant="ghost" className="h-8 w-8 text-slate-400 hover:text-blue-600 hover:bg-blue-50"><Edit2 className="h-4 w-4" /></Button>
                      <Button onClick={() => handleDelete(t.id)} size="icon" variant="ghost" className="h-8 w-8 text-slate-300 hover:text-rose-600 hover:bg-rose-50"><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      </main>

      {/* --- EDIT MODAL (SMALL WINDOW) --- */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-[425px] bg-white rounded-2xl border-none shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-black text-slate-900">Update Entry</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase text-slate-400 ml-1">Amount</label>
              <Input type="number" value={editForm.amount} onChange={(e) => setEditForm({...editForm, amount: e.target.value})} className="h-11 bg-slate-50 border-slate-200" />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase text-slate-400 ml-1">Type</label>
              <Input value={editForm.type} onChange={(e) => setEditForm({...editForm, type: e.target.value})} className="h-11 bg-slate-50 border-slate-200" />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase text-slate-400 ml-1">Category</label>
              <Input value={editForm.category} onChange={(e) => setEditForm({...editForm, category: e.target.value})} className="h-11 bg-slate-50 border-slate-200" />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase text-slate-400 ml-1">Note</label>
              <Input value={editForm.note} onChange={(e) => setEditForm({...editForm, note: e.target.value})} className="h-11 bg-slate-50 border-slate-200" />
            </div>
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="ghost" onClick={() => setIsOpen(false)} className="font-bold text-slate-400 hover:bg-slate-50">Cancel</Button>
            <Button onClick={handleUpdate} className="bg-slate-900 text-white hover:bg-slate-800 px-8 font-bold">Update Record</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}