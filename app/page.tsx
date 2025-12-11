'use client';

import { useEffect, useMemo, useState } from 'react';

type Category = {
  id: string;
  name: string;
  styleKey: ColorKey;
};

type Expense = {
  id: string;
  date: string; // YYYY-MM-DD
  amount: number; // in major units (e.g., 12.34)
  categoryId: string;
  merchant: string;
  notes?: string;
};

type ColorKey =
  | 'indigo'
  | 'emerald'
  | 'rose'
  | 'amber'
  | 'violet'
  | 'sky'
  | 'teal'
  | 'pink'
  | 'cyan'
  | 'lime'
  | 'fuchsia'
  | 'orange';

const COLOR_STYLES: Record<
  ColorKey,
  {
    badgeBg: string;
    badgeText: string;
    badgeRing: string;
    dot: string;
    softBg: string;
    softText: string;
  }
> = {
  indigo: {
    badgeBg: 'bg-indigo-50',
    badgeText: 'text-indigo-700',
    badgeRing: 'ring-indigo-200',
    dot: 'bg-indigo-500',
    softBg: 'bg-indigo-100',
    softText: 'text-indigo-600',
  },
  emerald: {
    badgeBg: 'bg-emerald-50',
    badgeText: 'text-emerald-700',
    badgeRing: 'ring-emerald-200',
    dot: 'bg-emerald-500',
    softBg: 'bg-emerald-100',
    softText: 'text-emerald-600',
  },
  rose: {
    badgeBg: 'bg-rose-50',
    badgeText: 'text-rose-700',
    badgeRing: 'ring-rose-200',
    dot: 'bg-rose-500',
    softBg: 'bg-rose-100',
    softText: 'text-rose-600',
  },
  amber: {
    badgeBg: 'bg-amber-50',
    badgeText: 'text-amber-700',
    badgeRing: 'ring-amber-200',
    dot: 'bg-amber-500',
    softBg: 'bg-amber-100',
    softText: 'text-amber-600',
  },
  violet: {
    badgeBg: 'bg-violet-50',
    badgeText: 'text-violet-700',
    badgeRing: 'ring-violet-200',
    dot: 'bg-violet-500',
    softBg: 'bg-violet-100',
    softText: 'text-violet-600',
  },
  sky: {
    badgeBg: 'bg-sky-50',
    badgeText: 'text-sky-700',
    badgeRing: 'ring-sky-200',
    dot: 'bg-sky-500',
    softBg: 'bg-sky-100',
    softText: 'text-sky-600',
  },
  teal: {
    badgeBg: 'bg-teal-50',
    badgeText: 'text-teal-700',
    badgeRing: 'ring-teal-200',
    dot: 'bg-teal-500',
    softBg: 'bg-teal-100',
    softText: 'text-teal-600',
  },
  pink: {
    badgeBg: 'bg-pink-50',
    badgeText: 'text-pink-700',
    badgeRing: 'ring-pink-200',
    dot: 'bg-pink-500',
    softBg: 'bg-pink-100',
    softText: 'text-pink-600',
  },
  cyan: {
    badgeBg: 'bg-cyan-50',
    badgeText: 'text-cyan-700',
    badgeRing: 'ring-cyan-200',
    dot: 'bg-cyan-500',
    softBg: 'bg-cyan-100',
    softText: 'text-cyan-600',
  },
  lime: {
    badgeBg: 'bg-lime-50',
    badgeText: 'text-lime-700',
    badgeRing: 'ring-lime-200',
    dot: 'bg-lime-500',
    softBg: 'bg-lime-100',
    softText: 'text-lime-600',
  },
  fuchsia: {
    badgeBg: 'bg-fuchsia-50',
    badgeText: 'text-fuchsia-700',
    badgeRing: 'ring-fuchsia-200',
    dot: 'bg-fuchsia-500',
    softBg: 'bg-fuchsia-100',
    softText: 'text-fuchsia-600',
  },
  orange: {
    badgeBg: 'bg-orange-50',
    badgeText: 'text-orange-700',
    badgeRing: 'ring-orange-200',
    dot: 'bg-orange-500',
    softBg: 'bg-orange-100',
    softText: 'text-orange-600',
  },
};

const COLOR_KEYS: ColorKey[] = Object.keys(COLOR_STYLES) as ColorKey[];

const LS_KEYS = {
  categories: 'bt_categories_v1',
  expenses: 'bt_expenses_v1',
};

function uid() {
  return `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function todayStr() {
  const d = new Date();
  return formatDateInput(d);
}

function currentMonthStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function formatCurrency(amount: number) {
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 2,
    }).format(isFinite(amount) ? amount : 0);
  } catch {
    return `$${amount.toFixed(2)}`;
  }
}

function monthLabel(ym: string) {
  const [y, m] = ym.split('-').map((v) => parseInt(v, 10));
  const d = new Date(y, m - 1, 1);
  return d.toLocaleString(undefined, { month: 'long', year: 'numeric' });
}

function formatDateHuman(dateStr: string) {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

function formatDateInput(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export default function Home() {
  // Core state
  const [selectedMonth, setSelectedMonth] = useState<string>(currentMonthStr());
  const [categories, setCategories] = useState<Category[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);

  // UI state
  const [search, setSearch] = useState('');
  const [filterCategoryId, setFilterCategoryId] = useState<string>('all');
  const [sort, setSort] = useState<'date_desc' | 'date_asc' | 'amount_desc' | 'amount_asc'>('date_desc');

  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);

  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryColor, setNewCategoryColor] = useState<ColorKey>('indigo');

  // Load from localStorage, set defaults if empty
  useEffect(() => {
    try {
      const catRaw = localStorage.getItem(LS_KEYS.categories);
      const expRaw = localStorage.getItem(LS_KEYS.expenses);
      if (catRaw) {
        setCategories(JSON.parse(catRaw) as Category[]);
      } else {
        const defaults: Category[] = [
          { id: uid(), name: 'Groceries', styleKey: 'emerald' },
          { id: uid(), name: 'Dining Out', styleKey: 'rose' },
          { id: uid(), name: 'Transport', styleKey: 'sky' },
          { id: uid(), name: 'Utilities', styleKey: 'violet' },
          { id: uid(), name: 'Entertainment', styleKey: 'indigo' },
          { id: uid(), name: 'Shopping', styleKey: 'pink' },
          { id: uid(), name: 'Health', styleKey: 'teal' },
          { id: uid(), name: 'Travel', styleKey: 'amber' },
        ];
        setCategories(defaults);
        localStorage.setItem(LS_KEYS.categories, JSON.stringify(defaults));
      }
      if (expRaw) {
        setExpenses(JSON.parse(expRaw) as Expense[]);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(LS_KEYS.categories, JSON.stringify(categories));
    } catch {
      // ignore
    }
  }, [categories]);

  useEffect(() => {
    try {
      localStorage.setItem(LS_KEYS.expenses, JSON.stringify(expenses));
    } catch {
      // ignore
    }
  }, [expenses]);

  // Derived data
  const monthExpenses = useMemo(() => {
    const prefix = `${selectedMonth}-`;
    let filtered = expenses.filter((e) => e.date.startsWith(prefix));
    if (filterCategoryId !== 'all') {
      filtered = filtered.filter((e) => e.categoryId === filterCategoryId);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      filtered = filtered.filter(
        (e) =>
          e.merchant.toLowerCase().includes(q) ||
          (e.notes ? e.notes.toLowerCase().includes(q) : false)
      );
    }
    const sorted = [...filtered].sort((a, b) => {
      switch (sort) {
        case 'date_desc':
          return a.date < b.date ? 1 : a.date > b.date ? -1 : 0;
        case 'date_asc':
          return a.date > b.date ? 1 : a.date < b.date ? -1 : 0;
        case 'amount_desc':
          return b.amount - a.amount;
        case 'amount_asc':
          return a.amount - b.amount;
        default:
          return 0;
      }
    });
    return sorted;
  }, [expenses, selectedMonth, filterCategoryId, search, sort]);

  const monthTotal = useMemo(
    () => monthExpenses.reduce((sum, e) => sum + e.amount, 0),
    [monthExpenses]
  );

  const categoryMap = useMemo(() => {
    const m = new Map<string, Category>();
    categories.forEach((c) => m.set(c.id, c));
    return m;
  }, [categories]);

  // Handlers
  function changeMonth(offset: number) {
    const [yStr, mStr] = selectedMonth.split('-');
    const y = parseInt(yStr, 10);
    const m = parseInt(mStr, 10);
    const d = new Date(y, m - 1 + offset, 1);
    const newVal = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    setSelectedMonth(newVal);
  }

  function openAddExpense() {
    setEditingExpense({
      id: '',
      date: seedDateForMonth(selectedMonth),
      amount: 0,
      categoryId: categories[0]?.id ?? '',
      merchant: '',
      notes: '',
    });
    setShowExpenseModal(true);
  }

  function openEditExpense(expense: Expense) {
    setEditingExpense({ ...expense });
    setShowExpenseModal(true);
  }

  function closeExpenseModal() {
    setShowExpenseModal(false);
    setEditingExpense(null);
  }

  function seedDateForMonth(ym: string) {
    // Default to today if in same month, otherwise first day of month
    const isThisMonth = ym === currentMonthStr();
    if (isThisMonth) return todayStr();
    const [y, m] = ym.split('-').map((v) => parseInt(v, 10));
    return `${y}-${String(m).padStart(2, '0')}-01`;
  }

  function saveExpense() {
    if (!editingExpense) return;
    const { id, date, merchant, categoryId, amount } = editingExpense;
    if (!date || !merchant.trim() || !categoryId || !(amount > 0)) return;

    if (id) {
      setExpenses((prev) => prev.map((e) => (e.id === id ? editingExpense : e)));
    } else {
      const newExp: Expense = { ...editingExpense, id: uid() };
      setExpenses((prev) => [newExp, ...prev]);
    }
    closeExpenseModal();
  }

  function deleteExpense(id: string) {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
  }

  function addCategory() {
    const name = newCategoryName.trim();
    if (!name) return;
    const cat: Category = { id: uid(), name, styleKey: newCategoryColor };
    setCategories((prev) => [cat, ...prev]);
    setNewCategoryName('');
  }

  function renameCategory(id: string, name: string) {
    setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, name } : c)));
  }

  function recolorCategory(id: string, styleKey: ColorKey) {
    setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, styleKey } : c)));
  }

  function removeCategory(id: string) {
    // If category used by expenses, keep expenses but remove reference by setting to first category if exists
    setExpenses((prev) =>
      prev.map((e) =>
        e.categoryId === id ? { ...e, categoryId: categories.find((c) => c.id !== id)?.id ?? '' } : e
      )
    );
    setCategories((prev) => prev.filter((c) => c.id !== id));
  }

  const hasCategories = categories.length > 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white">
      <div className="mx-auto max-w-6xl px-6 py-10">
        {/* Header */}
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Budget Tracker
            </h1>
            <p className="mt-1 text-slate-600">
              Track your monthly spending with ease.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => changeMonth(-1)}
              className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-700 shadow-sm hover:bg-slate-50"
              aria-label="Previous month"
              title="Previous month"
            >
              <ChevronLeftIcon />
            </button>

            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2 shadow-sm">
              <div className="text-sm font-medium text-slate-600">Month</div>
              <input
                type="month"
                className="rounded-md border border-slate-200 px-2 py-1 text-sm text-slate-800 focus:border-slate-300 focus:outline-none"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
              />
              <div className="text-sm font-semibold text-slate-900">{monthLabel(selectedMonth)}</div>
            </div>

            <button
              type="button"
              onClick={() => changeMonth(1)}
              className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-700 shadow-sm hover:bg-slate-50"
              aria-label="Next month"
              title="Next month"
            >
              <ChevronRightIcon />
            </button>
          </div>
        </div>

        {/* Summary cards */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="text-sm text-slate-600">Total spent</div>
            <div className="mt-2 text-2xl font-semibold text-slate-900">
              {formatCurrency(monthTotal)}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="text-sm text-slate-600">Transactions</div>
            <div className="mt-2 text-2xl font-semibold text-slate-900">{monthExpenses.length}</div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="text-sm text-slate-600">Categories</div>
            <div className="mt-2 text-2xl font-semibold text-slate-900">{categories.length}</div>
          </div>
        </div>

        {/* Toolbar */}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by merchant or notes..."
                className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-10 pr-3 text-slate-800 shadow-sm placeholder:text-slate-400 focus:border-slate-300 focus:outline-none"
              />
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <SearchIcon />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <select
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-sm focus:border-slate-300 focus:outline-none"
                value={filterCategoryId}
                onChange={(e) => setFilterCategoryId(e.target.value)}
              >
                <option value="all">All categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <select
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-sm focus:border-slate-300 focus:outline-none"
                value={sort}
                onChange={(e) => setSort(e.target.value as typeof sort)}
              >
                <option value="date_desc">Newest first</option>
                <option value="date_asc">Oldest first</option>
                <option value="amount_desc">Amount: high to low</option>
                <option value="amount_asc">Amount: low to high</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setShowCategoryModal(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-slate-700 shadow-sm hover:bg-slate-50"
            >
              <TagIcon />
              Manage categories
            </button>
            <button
              type="button"
              onClick={openAddExpense}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 font-medium text-white shadow-sm hover:bg-slate-800"
              disabled={!hasCategories}
              title={hasCategories ? 'Add new expense' : 'Create a category first'}
            >
              <PlusIcon />
              Add expense
            </button>
          </div>
        </div>

        {/* Expense list */}
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white shadow-sm">
          {monthExpenses.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
              <div className="rounded-full bg-slate-50 p-4 text-slate-400">
                <WalletIcon />
              </div>
              <div className="text-lg font-medium text-slate-900">No expenses yet</div>
              <p className="max-w-md text-sm text-slate-600">
                Start by adding your first expense for {monthLabel(selectedMonth)}.
              </p>
              <div className="mt-2 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowCategoryModal(true)}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-slate-700 shadow-sm hover:bg-slate-50"
                >
                  <TagIcon />
                  Manage categories
                </button>
                <button
                  type="button"
                  onClick={openAddExpense}
                  className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 font-medium text-white shadow-sm hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                  disabled={!hasCategories}
                >
                  <PlusIcon />
                  Add expense
                </button>
              </div>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {monthExpenses.map((e) => {
                const cat = categoryMap.get(e.categoryId);
                const style = cat ? COLOR_STYLES[cat.styleKey] : COLOR_STYLES.indigo;
                return (
                  <li key={e.id} className="flex items-center justify-between p-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                        <div className="flex items-center gap-2">
                          <span className={`h-2 w-2 rounded-full ${style.dot}`} />
                          <span className="text-sm font-medium text-slate-900">
                            {e.merchant || 'Untitled'}
                          </span>
                        </div>
                        {cat && (
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs ring-1 ${style.badgeBg} ${style.badgeText} ${style.badgeRing}`}
                          >
                            {cat.name}
                          </span>
                        )}
                        <span className="text-xs text-slate-500">• {formatDateHuman(e.date)}</span>
                      </div>
                      {e.notes ? (
                        <div className="mt-1 truncate text-sm text-slate-600">{e.notes}</div>
                      ) : null}
                    </div>
                    <div className="flex items-center gap-3 pl-3">
                      <div className="tabular-nums text-right text-base font-semibold text-slate-900">
                        {formatCurrency(e.amount)}
                      </div>
                      <button
                        type="button"
                        onClick={() => openEditExpense(e)}
                        className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50"
                        title="Edit"
                      >
                        <PencilIcon />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteExpense(e.id)}
                        className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50"
                        title="Delete"
                      >
                        <TrashIcon />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {/* Expense Modal */}
      {showExpenseModal && editingExpense && (
        <Modal onClose={closeExpenseModal} title={editingExpense.id ? 'Edit expense' : 'Add expense'}>
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-slate-700">Date</label>
                <input
                  type="date"
                  value={editingExpense.date}
                  onChange={(e) =>
                    setEditingExpense((prev) => (prev ? { ...prev, date: e.target.value } : prev))
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-800 shadow-sm focus:border-slate-300 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Amount</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={editingExpense.amount}
                  onChange={(e) =>
                    setEditingExpense((prev) =>
                      prev ? { ...prev, amount: Number(e.target.value) } : prev
                    )
                  }
                  placeholder="0.00"
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-800 shadow-sm focus:border-slate-300 focus:outline-none"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-slate-700">Category</label>
                <select
                  value={editingExpense.categoryId}
                  onChange={(e) =>
                    setEditingExpense((prev) => (prev ? { ...prev, categoryId: e.target.value } : prev))
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-800 shadow-sm focus:border-slate-300 focus:outline-none"
                >
                  {categories.length === 0 ? (
                    <option value="">No categories</option>
                  ) : null}
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Merchant / Description
                </label>
                <input
                  type="text"
                  value={editingExpense.merchant}
                  onChange={(e) =>
                    setEditingExpense((prev) => (prev ? { ...prev, merchant: e.target.value } : prev))
                  }
                  placeholder="e.g., Whole Foods"
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-800 shadow-sm focus:border-slate-300 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">Notes</label>
              <textarea
                rows={3}
                value={editingExpense.notes ?? ''}
                onChange={(e) =>
                  setEditingExpense((prev) => (prev ? { ...prev, notes: e.target.value } : prev))
                }
                placeholder="Optional"
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-800 shadow-sm focus:border-slate-300 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={closeExpenseModal}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-slate-700 shadow-sm hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={saveExpense}
                disabled={
                  !editingExpense.merchant.trim() ||
                  !(editingExpense.amount > 0) ||
                  !editingExpense.categoryId
                }
                className="rounded-xl bg-slate-900 px-4 py-2 font-medium text-white shadow-sm hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Save
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Category Manager */}
      {showCategoryModal && (
        <Modal onClose={() => setShowCategoryModal(false)} title="Manage categories">
          <div className="space-y-5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-slate-700">New category name</label>
                <input
                  type="text"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="e.g., Subscriptions"
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-800 shadow-sm focus:border-slate-300 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Color</label>
                <div className="mt-1 grid grid-cols-6 gap-2">
                  {COLOR_KEYS.map((key) => {
                    const s = COLOR_STYLES[key];
                    const active = newCategoryColor === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setNewCategoryColor(key)}
                        className={`h-8 rounded-lg ring-1 ring-inset ${s.softBg} ${active ? 'ring-slate-900' : 'ring-slate-200'}`}
                        title={key}
                        aria-label={key}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
            <div className="flex items-center justify-end">
              <button
                type="button"
                onClick={addCategory}
                disabled={!newCategoryName.trim()}
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 font-medium text-white shadow-sm hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <PlusIcon />
                Add category
              </button>
            </div>

            <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
              {categories.length === 0 ? (
                <div className="p-6 text-sm text-slate-600">No categories yet.</div>
              ) : (
                categories.map((c) => {
                  const s = COLOR_STYLES[c.styleKey];
                  return (
                    <div key={c.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <span className={`h-2 w-2 rounded-full ${s.dot}`} />
                        <input
                          type="text"
                          value={c.name}
                          onChange={(e) => renameCategory(c.id, e.target.value)}
                          className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-800 shadow-sm focus:border-slate-300 focus:outline-none"
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="grid grid-cols-6 gap-1">
                          {COLOR_KEYS.map((key) => {
                            const style = COLOR_STYLES[key];
                            const active = c.styleKey === key;
                            return (
                              <button
                                key={key}
                                type="button"
                                onClick={() => recolorCategory(c.id, key)}
                                className={`h-6 w-6 rounded-md ring-1 ring-inset ${style.softBg} ${active ? 'ring-slate-900' : 'ring-slate-200'}`}
                                title={`Set ${key}`}
                                aria-label={`Set ${key}`}
                              />
                            );
                          })}
                        </div>
                        <button
                          type="button"
                          onClick={() => removeCategory(c.id)}
                          className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50"
                          title="Delete category"
                        >
                          <TrashIcon />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

/* UI helpers */

function Modal(props: { onClose: () => void; title: string; children: React.ReactNode }) {
  const { onClose, title, children } = props;
  return (
    <div className="fixed inset-0 z-50">
      <div
        className="absolute inset-0 bg-slate-900/20 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="absolute inset-0 flex items-end justify-center p-4 sm:items-center">
        <div className="w-full max-w-2xl translate-y-0 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
          <div className="flex items-start justify-between">
            <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
            <button
              type="button"
              onClick={onClose}
              className="ml-3 inline-flex items-center justify-center rounded-lg p-2 text-slate-500 hover:bg-slate-50"
              aria-label="Close"
              title="Close"
            >
              <XIcon />
            </button>
          </div>
          <div className="mt-4">{children}</div>
        </div>
      </div>
    </div>
  );
}

/* Icons (inline SVGs) */

function ChevronLeftIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M15 19l-7-7 7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M9 5l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M21 21l-4.35-4.35M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function TagIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L3 13V3h10l7.59 7.59a2 2 0 0 1 0 2.82Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="7.5" cy="7.5" r="1.5" fill="currentColor" />
    </svg>
  );
}

function WalletIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M21 12v5a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3h12M21 12h-4a2 2 0 1 0 0 4h4v-4Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PencilIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 20h9"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M3 6h18M8 6l1-2h6l1 2m-1 0v12a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V6h10Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function XIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M18 6L6 18M6 6l12 12"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
