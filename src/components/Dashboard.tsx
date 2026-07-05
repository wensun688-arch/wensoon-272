/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { 
  ChevronLeft, ChevronRight, PlusCircle, ArrowUpRight, ArrowDownRight, 
  Trash2, Edit, Search, Calendar, Filter, HelpCircle, AlertCircle
} from 'lucide-react';
import { Transaction, INCOME_CATEGORIES, EXPENSE_CATEGORIES } from '../types';

interface DashboardProps {
  transactions: Transaction[];
  onEditTransaction: (tx: Transaction) => void;
  onDeleteTransaction: (id: string) => void;
  onAddTransactionClick: () => void;
  selectedMonth: string; // YYYY-MM
  setSelectedMonth: (month: string) => void;
}

export default function Dashboard({
  transactions,
  onEditTransaction,
  onDeleteTransaction,
  onAddTransactionClick,
  selectedMonth,
  setSelectedMonth,
}: DashboardProps) {
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Thai Month mapping helper
  const getThaiMonthYear = (yearMonthStr: string) => {
    const [yearStr, monthStr] = yearMonthStr.split('-');
    const year = parseInt(yearStr);
    const monthIndex = parseInt(monthStr) - 1;
    const months = [
      'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
      'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
    ];
    // Convert to Buddhist Era (+543) for local feel
    const thaiYear = year + 543;
    return `${months[monthIndex]} ${thaiYear}`;
  };

  // Switch month
  const changeMonth = (direction: 'prev' | 'next') => {
    const [yearStr, monthStr] = selectedMonth.split('-');
    let year = parseInt(yearStr);
    let month = parseInt(monthStr);

    if (direction === 'prev') {
      month--;
      if (month === 0) {
        month = 12;
        year--;
      }
    } else {
      month++;
      if (month === 13) {
        month = 1;
        year++;
      }
    }

    const nextMonthStr = String(month).padStart(2, '0');
    setSelectedMonth(`${year}-${nextMonthStr}`);
  };

  // Filter transactions for selected month
  const monthlyTransactions = transactions.filter(tx => tx.date.startsWith(selectedMonth));

  // Calculate stats for current month
  const stats = monthlyTransactions.reduce(
    (acc, tx) => {
      if (tx.type === 'income') {
        acc.income += tx.amount;
      } else {
        acc.expense += tx.amount;
      }
      return acc;
    },
    { income: 0, expense: 0 }
  );

  const balance = stats.income - stats.expense;

  // Filtered transactions for display (with search + type filters)
  const displayTransactions = monthlyTransactions.filter((tx) => {
    const matchesType = 
      filterType === 'all' || 
      tx.type === filterType;
    
    const matchesSearch = 
      tx.category.toLowerCase().includes(searchQuery.toLowerCase()) || 
      (tx.note && tx.note.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesType && matchesSearch;
  });

  // Group transactions by Date for daily breakdown
  const groupedTransactions: { [date: string]: Transaction[] } = {};
  displayTransactions.forEach((tx) => {
    if (!groupedTransactions[tx.date]) {
      groupedTransactions[tx.date] = [];
    }
    groupedTransactions[tx.date].push(tx);
  });

  // Helper to format date (e.g. "4 ก.ค. 2026")
  const formatThaiDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const monthsShort = [
      'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
      'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
    ];
    return `${date.getDate()} ${monthsShort[date.getMonth()]} ${date.getFullYear() + 543}`;
  };

  // Helper to get total of day
  const getDailySubtotal = (txs: Transaction[]) => {
    return txs.reduce((sum, tx) => {
      const val = tx.type === 'income' ? tx.amount : -tx.amount;
      return sum + val;
    }, 0);
  };

  // Find color and details for a category
  const getCategoryColor = (name: string) => {
    const all = [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES];
    const found = all.find(c => c.label === name);
    return found ? found.color : '#6B7280';
  };

  return (
    <div className="pb-24 pt-4 max-w-md mx-auto px-4 space-y-6">
      {/* Month Switcher Header */}
      <div className="flex items-center justify-between bg-white px-4 py-3.5 rounded-2xl border border-slate-100 shadow-sm">
        <button
          id="btn-prev-month"
          onClick={() => changeMonth('prev')}
          className="p-1.5 rounded-xl hover:bg-slate-50 text-slate-500 active:scale-95 transition-transform cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-indigo-500" />
          <span className="text-sm font-bold text-slate-700 tracking-wide">
            {getThaiMonthYear(selectedMonth)}
          </span>
        </div>
        <button
          id="btn-next-month"
          onClick={() => changeMonth('next')}
          className="p-1.5 rounded-xl hover:bg-slate-50 text-slate-500 active:scale-95 transition-transform cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Hero Balance Card */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-tr from-slate-900 to-indigo-950 p-6 text-white shadow-xl shadow-indigo-100">
        {/* Subtle decorative circles */}
        <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-indigo-500/10 rounded-full blur-xl pointer-events-none" />
        <div className="absolute -left-10 -top-10 w-40 h-40 bg-emerald-500/10 rounded-full blur-xl pointer-events-none" />

        <div className="space-y-4">
          <div>
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">ยอดเงินคงเหลือสุทธิ</div>
            <div className={`text-3xl font-extrabold tracking-tight ${balance >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              ฿{balance.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-emerald-500/15 rounded-xl text-emerald-400">
                <ArrowUpRight className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[10px] text-slate-400 uppercase font-bold">รายรับรวม</div>
                <div className="text-sm font-extrabold text-slate-100">
                  +฿{stats.income.toLocaleString('th-TH', { maximumFractionDigits: 0 })}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-red-500/15 rounded-xl text-red-400">
                <ArrowDownRight className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[10px] text-slate-400 uppercase font-bold">รายจ่ายรวม</div>
                <div className="text-sm font-extrabold text-slate-100">
                  -฿{stats.expense.toLocaleString('th-TH', { maximumFractionDigits: 0 })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Simple Spending Meter / Safe Warning */}
      {stats.income > 0 && (
        <div className="bg-white p-4 rounded-2xl border border-slate-50 shadow-sm space-y-2">
          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-500 font-medium">สัดส่วนค่าใช้จ่ายต่อรายได้</span>
            <span className={`font-bold ${stats.expense / stats.income > 0.8 ? 'text-red-500' : 'text-slate-600'}`}>
              {Math.min(100, Math.round((stats.expense / stats.income) * 100))}%
            </span>
          </div>
          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
            <div 
              className={`h-full transition-all duration-500 rounded-full ${
                stats.expense / stats.income > 0.8 
                  ? 'bg-rose-500' 
                  : stats.expense / stats.income > 0.5 
                    ? 'bg-amber-400' 
                    : 'bg-indigo-500'
              }`}
              style={{ width: `${Math.min(100, (stats.expense / stats.income) * 100)}%` }}
            />
          </div>
          {stats.expense / stats.income > 0.8 && (
            <div className="flex items-center gap-1.5 text-[10px] text-rose-500 font-semibold pt-0.5">
              <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
              <span>คำเตือน: คุณเริ่มใช้จ่ายเกิน 80% ของรายได้แล้ว! ควรระมัดระวัง</span>
            </div>
          )}
        </div>
      )}

      {/* Quick Search & Filters */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            id="search-transactions"
            placeholder="ค้นหาหมวดหมู่ หรือคำบันทึก..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white border border-slate-100 rounded-2xl pl-10 pr-4 py-2.5 text-xs focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-50 transition-all text-slate-700 shadow-sm"
          />
        </div>

        {/* Filters Row */}
        <div className="flex items-center gap-2">
          <button
            id="filter-all"
            onClick={() => setFilterType('all')}
            className={`flex-1 py-2 text-center text-xs font-semibold rounded-xl transition-all cursor-pointer ${
              filterType === 'all'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-white hover:bg-slate-50 border border-slate-100 text-slate-500'
            }`}
          >
            ทั้งหมด
          </button>
          <button
            id="filter-expense"
            onClick={() => setFilterType('expense')}
            className={`flex-1 py-2 text-center text-xs font-semibold rounded-xl transition-all cursor-pointer ${
              filterType === 'expense'
                ? 'bg-red-500 text-white shadow-sm'
                : 'bg-white hover:bg-slate-50 border border-slate-100 text-slate-500'
            }`}
          >
            รายจ่าย
          </button>
          <button
            id="filter-income"
            onClick={() => setFilterType('income')}
            className={`flex-1 py-2 text-center text-xs font-semibold rounded-xl transition-all cursor-pointer ${
              filterType === 'income'
                ? 'bg-emerald-500 text-white shadow-sm'
                : 'bg-white hover:bg-slate-50 border border-slate-100 text-slate-500'
            }`}
          >
            รายรับ
          </button>
        </div>
      </div>

      {/* Transaction List Grouped by Day */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">รายการธุรกรรมล่าสุด</h3>
          <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full font-semibold">
            {displayTransactions.length} รายการ
          </span>
        </div>

        {displayTransactions.length === 0 ? (
          <div className="bg-white border border-dashed border-slate-200 rounded-3xl p-8 text-center space-y-2.5">
            <HelpCircle className="w-10 h-10 text-slate-300 mx-auto" />
            <div className="text-xs font-bold text-slate-600">ไม่มีข้อมูลที่ตรงกัน</div>
            <p className="text-[10px] text-slate-400 leading-relaxed max-w-xs mx-auto">
              ยังไม่มีการบันทึกรายการรายรับ-รายจ่ายที่ตรงกับเดือนหรือคำค้นหาของคุณ กดปุ่มบันทึกด้านล่างเพื่อเริ่มสร้างรายการแรกกันเลย!
            </p>
            <button
              id="btn-empty-add"
              onClick={onAddTransactionClick}
              className="mt-1 text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors cursor-pointer"
            >
              + เริ่มบันทึกตอนนี้
            </button>
          </div>
        ) : (
          Object.keys(groupedTransactions)
            .sort((a, b) => b.localeCompare(a)) // Latest day first
            .map((dateKey) => {
              const dailyTxs = groupedTransactions[dateKey];
              const dailyTotal = getDailySubtotal(dailyTxs);

              return (
                <div key={dateKey} className="space-y-2">
                  {/* Day Header */}
                  <div className="flex justify-between items-center text-[10px] font-bold text-slate-400 px-1">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-slate-400" />
                      <span>{formatThaiDate(dateKey)}</span>
                    </div>
                    <span className={dailyTotal >= 0 ? 'text-emerald-500' : 'text-rose-500'}>
                      {dailyTotal >= 0 ? '+' : ''}฿{dailyTotal.toLocaleString('th-TH')}
                    </span>
                  </div>

                  {/* Daily items */}
                  <div className="bg-white border border-slate-100 rounded-2xl shadow-sm divide-y divide-slate-50 overflow-hidden">
                    {dailyTxs.map((tx) => {
                      const color = getCategoryColor(tx.category);
                      return (
                        <div
                          key={tx.id}
                          className="p-3.5 hover:bg-slate-50/50 transition-colors flex items-center justify-between group"
                        >
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            {/* Dot indicator */}
                            <div
                              className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                              style={{ backgroundColor: color }}
                            />
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-slate-700 truncate">
                                {tx.category}
                              </div>
                              {tx.note && (
                                <div className="text-[10px] text-slate-400 truncate mt-0.5 font-medium">
                                  {tx.note}
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Right Action buttons and Amount */}
                          <div className="flex items-center gap-3">
                            <span
                              className={`text-xs font-extrabold flex-shrink-0 ${
                                tx.type === 'income' ? 'text-emerald-500' : 'text-rose-500'
                              }`}
                            >
                              {tx.type === 'income' ? '+' : '-'}฿{tx.amount.toLocaleString('th-TH')}
                            </span>

                            {/* Hover/Tap Actions */}
                            <div className="flex gap-1.5 pl-2">
                              <button
                                id={`btn-edit-${tx.id}`}
                                onClick={() => onEditTransaction(tx)}
                                className="p-1 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-slate-100 transition-colors cursor-pointer"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </button>
                              <button
                                id={`btn-delete-${tx.id}`}
                                onClick={() => onDeleteTransaction(tx.id)}
                                className="p-1 rounded-lg text-slate-400 hover:text-red-500 hover:bg-slate-100 transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })
        )}
      </div>
    </div>
  );
}
