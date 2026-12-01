import React, { useMemo, useRef, useState } from 'react';
import {
  Plus,
  Upload,
  Download,
  Pencil,
  Trash2,
  Search,
  Database,
  X,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { api } from '../api';
import { CATEGORY_COLORS, formatINR } from '../utils/format';

const DEFAULT_CATEGORIES = [
  'Food',
  'Shopping',
  'Transportation',
  'Entertainment',
  'Bills',
  'Healthcare',
  'Education',
  'Travel',
  'Other',
];

const PAYMENT_METHODS = ['UPI', 'Credit Card', 'Card', 'Cash', 'NetBanking'];

export default function ExpensesView({
  data,
  onAddTx,
  onUpdateTx,
  onDeleteTx,
  onUploadCsv,
  onLoadDemo,
  loadingDemo,
}) {
  const categories = data?.categories || DEFAULT_CATEGORIES;
  const transactions = data?.transactions || [];

  const todayStr = new Date().toISOString().slice(0, 10);
  const [form, setForm] = useState({
    name: '',
    amount: '',
    category: 'Food',
    date: todayStr,
    payment_method: 'UPI',
  });
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null);
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('All');
  const fileInputRef = useRef(null);

  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      const matchesCat = filterCat === 'All' || tx.category === filterCat;
      const matchesSearch =
        !search.trim() ||
        tx.name.toLowerCase().includes(search.toLowerCase()) ||
        tx.category.toLowerCase().includes(search.toLowerCase());
      return matchesCat && matchesSearch;
    });
  }, [transactions, search, filterCat]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatusMsg(null);
    const numAmount = Number(form.amount);
    if (!form.name.trim()) {
      setStatusMsg({ type: 'error', text: 'Please enter a transaction name.' });
      return;
    }
    if (!Number.isFinite(numAmount) || numAmount <= 0) {
      setStatusMsg({ type: 'error', text: 'Amount must be greater than ₹0.' });
      return;
    }

    setSubmitting(true);
    try {
      if (editingId) {
        await onUpdateTx(editingId, { ...form, amount: numAmount });
        setStatusMsg({ type: 'success', text: 'Transaction updated and analytics refreshed.' });
        setEditingId(null);
      } else {
        await onAddTx({ ...form, amount: numAmount });
        setStatusMsg({ type: 'success', text: 'Expense added! Personality & Mood Score updated.' });
      }
      setForm({ name: '', amount: '', category: 'Food', date: todayStr, payment_method: 'UPI' });
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditClick = (tx) => {
    setEditingId(tx.id);
    setForm({
      name: tx.name,
      amount: String(tx.amount),
      category: tx.category,
      date: tx.date,
      payment_method: tx.payment_method || 'UPI',
    });
    setStatusMsg(null);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setForm({ name: '', amount: '', category: 'Food', date: todayStr, payment_method: 'UPI' });
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setStatusMsg(null);
    try {
      const res = await onUploadCsv(file);
      setStatusMsg({
        type: 'success',
        text: `Imported ${res.imported_count} transactions from CSV${
          res.skipped_count ? ` (${res.skipped_count} invalid rows skipped)` : ''
        }.`,
      });
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message });
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">Expense Manager</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Add expenses manually, import a CSV bank statement, or load sample ₹ transactions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href={api.sampleCsvUrl}
            download="moneymood_sample_expenses.csv"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/80 px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-cyan-400/50 hover:text-white transition"
          >
            <Download className="h-3.5 w-3.5 text-cyan-400" />
            Sample CSV Template
          </a>
          <button
            onClick={onLoadDemo}
            disabled={loadingDemo}
            className="inline-flex items-center gap-1.5 rounded-xl border border-violet-500/40 bg-violet-500/15 px-3.5 py-2 text-xs font-medium text-violet-200 hover:bg-violet-500/25 transition cursor-pointer disabled:opacity-50"
          >
            <Database className="h-3.5 w-3.5" />
            {loadingDemo ? 'Loading...' : 'Load Demo Data'}
          </button>
        </div>
      </div>

      {statusMsg && (
        <div
          className={`flex items-center justify-between rounded-2xl border px-4 py-3 text-xs ${
            statusMsg.type === 'success'
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
              : 'border-rose-500/30 bg-rose-500/10 text-rose-200'
          }`}
        >
          <span className="flex items-center gap-2">
            {statusMsg.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            {statusMsg.text}
          </span>
          <button onClick={() => setStatusMsg(null)} className="cursor-pointer opacity-70 hover:opacity-100">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Column: Manual Form + CSV Upload */}
        <div className="space-y-6 lg:col-span-4">
          <form onSubmit={handleSubmit} className="glass-card rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-white">
                {editingId ? 'Edit Transaction' : 'Add New Expense'}
              </h2>
              {editingId && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="text-xs text-slate-400 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Transaction Name</label>
              <input
                type="text"
                placeholder="e.g., Swiggy Dinner, Metro Recharge"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl border border-slate-700/80 bg-slate-950/70 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-violet-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">Amount (₹)</label>
                <input
                  type="number"
                  min="1"
                  step="any"
                  placeholder="450"
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  className="w-full rounded-xl border border-slate-700/80 bg-slate-950/70 px-3.5 py-2.5 font-mono-num text-sm text-white placeholder-slate-500 focus:border-violet-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">Date</label>
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  className="w-full rounded-xl border border-slate-700/80 bg-slate-950/70 px-3 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">Category</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full rounded-xl border border-slate-700/80 bg-slate-950/70 px-3 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">Payment Method</label>
                <select
                  value={form.payment_method}
                  onChange={(e) => setForm({ ...form, payment_method: e.target.value })}
                  className="w-full rounded-xl border border-slate-700/80 bg-slate-950/70 px-3 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                >
                  {PAYMENT_METHODS.map((pm) => (
                    <option key={pm} value={pm}>
                      {pm}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-600/25 hover:opacity-95 transition cursor-pointer disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              {submitting ? 'Saving...' : editingId ? 'Update Expense' : 'Add Expense'}
            </button>
          </form>

          {/* CSV Upload Card */}
          <div className="glass-card rounded-3xl p-6">
            <h3 className="font-display text-base font-semibold text-white">Bulk CSV Import</h3>
            <p className="text-xs text-slate-400 mt-1">
              Upload a CSV with columns: <code className="text-cyan-300">name, amount, category, date</code> (optional:{' '}
              <code className="text-cyan-300">payment_method</code>).
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,text/csv"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-4 w-full flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-600/90 bg-slate-950/40 px-4 py-6 text-center hover:border-violet-400 hover:bg-violet-500/5 transition cursor-pointer"
            >
              <Upload className="h-6 w-6 text-violet-400" />
              <span className="text-xs font-semibold text-white">Click to Upload CSV File</span>
              <span className="text-[11px] text-slate-400">Parsed automatically with Pandas</span>
            </button>
          </div>
        </div>

        {/* Right Column: Transactions Table */}
        <div className="glass-card rounded-3xl p-6 lg:col-span-8 flex flex-col">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <h2 className="font-display text-base font-semibold text-white">
              All Transactions ({filteredTransactions.length})
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search merchant..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="rounded-xl border border-slate-700/80 bg-slate-950/70 pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:border-violet-500 focus:outline-none"
                />
              </div>
              <select
                value={filterCat}
                onChange={(e) => setFilterCat(e.target.value)}
                className="rounded-xl border border-slate-700/80 bg-slate-950/70 px-3 py-1.5 text-xs text-white focus:border-violet-500 focus:outline-none"
              >
                <option value="All">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {filteredTransactions.length === 0 ? (
            <div className="py-16 text-center text-sm text-slate-400">
              No transactions match your filter. Add an expense or load demo data!
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="pb-3 font-medium">Transaction</th>
                    <th className="pb-3 font-medium">Category</th>
                    <th className="pb-3 font-medium">Date</th>
                    <th className="pb-3 font-medium hidden sm:table-cell">Method</th>
                    <th className="pb-3 font-medium text-right">Amount</th>
                    <th className="pb-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredTransactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-slate-900/40 transition">
                      <td className="py-3 pr-3 font-medium text-white">{tx.name}</td>
                      <td className="py-3 pr-3">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-2.5 py-0.5 text-[11px] text-slate-200 border border-slate-800">
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: CATEGORY_COLORS[tx.category] || '#94a3b8' }}
                          />
                          {tx.category}
                        </span>
                      </td>
                      <td className="py-3 pr-3 text-slate-400 font-mono-num">{tx.date}</td>
                      <td className="py-3 pr-3 text-slate-400 hidden sm:table-cell">{tx.payment_method || 'UPI'}</td>
                      <td className="py-3 pr-3 text-right font-mono-num font-semibold text-white">
                        {formatINR(tx.amount)}
                      </td>
                      <td className="py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            onClick={() => handleEditClick(tx)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-cyan-300 transition cursor-pointer"
                            title="Edit"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => onDeleteTx(tx.id)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/15 hover:text-rose-400 transition cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

