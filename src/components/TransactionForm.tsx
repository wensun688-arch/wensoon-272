/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  X, Calendar, Coins, Briefcase, TrendingUp, Gift, PlusCircle,
  Utensils, Car, Home as HomeIcon, ShoppingBag, Tv, HeartPulse, 
  GraduationCap, MinusCircle, Check
} from 'lucide-react';
import { Transaction, TransactionType, INCOME_CATEGORIES, EXPENSE_CATEGORIES } from '../types';

interface TransactionFormProps {
  transaction?: Transaction | null; // For editing
  onSubmit: (data: {
    type: TransactionType;
    amount: number;
    category: string;
    date: string;
    note?: string;
  }) => void;
  onCancel: () => void;
}

export default function TransactionForm({ transaction, onSubmit, onCancel }: TransactionFormProps) {
  const [type, setType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState<string>('');
  const [category, setCategory] = useState<string>('');
  const [date, setDate] = useState<string>(() => {
    const today = new Date();
    const tzOffset = today.getTimezoneOffset() * 60000; // offset in milliseconds
    const localISOTime = (new Date(today.getTime() - tzOffset)).toISOString().slice(0, 10);
    return localISOTime;
  });
  const [note, setNote] = useState<string>('');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (transaction) {
      setType(transaction.type);
      setAmount(transaction.amount.toString());
      setCategory(transaction.category);
      setDate(transaction.date);
      setNote(transaction.note || '');
    } else {
      // Pick first category as default when swapping type
      const firstCat = type === 'income' ? INCOME_CATEGORIES[0].label : EXPENSE_CATEGORIES[0].label;
      setCategory(firstCat);
    }
  }, [transaction]);

  // Sync default category if type changes and current category is not in that list
  useEffect(() => {
    if (!transaction) {
      const currentList = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
      const exists = currentList.some(c => c.label === category);
      if (!exists) {
        setCategory(currentList[0].label);
      }
    }
  }, [type]);

  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  // Icon mapper helper
  const renderCategoryIcon = (label: string, iconName: string, color: string) => {
    const iconProps = { className: "w-5 h-5", style: { color } };
    switch (iconName) {
      case 'Coins': return <Coins {...iconProps} />;
      case 'Briefcase': return <Briefcase {...iconProps} />;
      case 'TrendingUp': return <TrendingUp {...iconProps} />;
      case 'Gift': return <Gift {...iconProps} />;
      case 'PlusCircle': return <PlusCircle {...iconProps} />;
      case 'Utensils': return <Utensils {...iconProps} />;
      case 'Car': return <Car {...iconProps} />;
      case 'Home': return <HomeIcon {...iconProps} />;
      case 'ShoppingBag': return <ShoppingBag {...iconProps} />;
      case 'Tv': return <Tv {...iconProps} />;
      case 'HeartPulse': return <HeartPulse {...iconProps} />;
      case 'GraduationCap': return <GraduationCap {...iconProps} />;
      case 'MinusCircle': return <MinusCircle {...iconProps} />;
      default: return <MinusCircle {...iconProps} />;
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setError('กรุณากรอกจำนวนเงินให้ถูกต้อง (มากกว่า 0)');
      return;
    }

    if (!category) {
      setError('กรุณาเลือกหมวดหมู่');
      return;
    }

    if (!date) {
      setError('กรุณาเลือกวันที่');
      return;
    }

    onSubmit({
      type,
      amount: parsedAmount,
      category,
      date,
      note: note.trim(),
    });
  };

  // Helper for keyboard input of numbers
  const appendNum = (val: string) => {
    if (val === '.' && amount.includes('.')) return;
    if (amount === '0' && val !== '.') {
      setAmount(val);
    } else {
      setAmount(prev => prev + val);
    }
  };

  const handleBackspace = () => {
    setAmount(prev => prev.slice(0, -1));
  };

  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)] pb-12">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-white sticky top-0 z-10">
        <h2 className="text-lg font-bold text-slate-800">
          {transaction ? 'แก้ไขรายการ' : 'บันทึกรายรับ-รายจ่าย'}
        </h2>
        <button 
          id="btn-form-close"
          onClick={onCancel}
          className="p-1 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
        >
          <X className="w-6 h-6" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="p-4 space-y-5 flex-1 flex flex-col max-w-md mx-auto w-full">
        {/* Type Toggle */}
        <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
          <button
            type="button"
            id="btn-toggle-expense"
            onClick={() => setType('expense')}
            className={`py-2.5 text-center text-sm font-semibold rounded-lg transition-all cursor-pointer ${
              type === 'expense'
                ? 'bg-red-500 text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            รายจ่าย
          </button>
          <button
            type="button"
            id="btn-toggle-income"
            onClick={() => setType('income')}
            className={`py-2.5 text-center text-sm font-semibold rounded-lg transition-all cursor-pointer ${
              type === 'income'
                ? 'bg-emerald-500 text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            รายรับ
          </button>
        </div>

        {/* Amount Input */}
        <div className="text-center space-y-1 py-4">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">จำนวนเงิน (บาท)</label>
          <div className="relative flex items-center justify-center">
            <span className="text-3xl font-bold text-slate-400 mr-1">฿</span>
            <input
              type="number"
              id="input-amount"
              pattern="[0-9]*"
              inputMode="decimal"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="text-4xl font-extrabold text-slate-800 focus:outline-none bg-transparent text-center w-full max-w-[200px]"
              autoFocus
              required
            />
          </div>
        </div>

        {/* Date Selector */}
        <div className="flex items-center gap-3 bg-white p-3 rounded-xl border border-slate-100 shadow-sm">
          <Calendar className="w-5 h-5 text-slate-400 flex-shrink-0" />
          <div className="flex-1">
            <div className="text-[10px] text-slate-400 font-medium leading-none mb-1">วันที่ทำรายการ</div>
            <input
              type="date"
              id="input-date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="text-sm font-semibold text-slate-700 focus:outline-none w-full bg-transparent"
              required
            />
          </div>
        </div>

        {/* Category List */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">เลือกหมวดหมู่</label>
          <div className="grid grid-cols-4 gap-2">
            {categories.map((cat) => {
              const isSelected = category === cat.label;
              return (
                <button
                  type="button"
                  key={cat.id}
                  id={`btn-cat-${cat.id}`}
                  onClick={() => setCategory(cat.label)}
                  className={`flex flex-col items-center justify-center p-2 rounded-xl border text-center transition-all cursor-pointer h-20 relative ${
                    isSelected
                      ? 'border-indigo-600 bg-indigo-50/50 shadow-sm'
                      : 'border-slate-100 hover:border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div className={`p-1.5 rounded-lg mb-1 transition-transform ${isSelected ? 'scale-110' : ''}`}>
                    {renderCategoryIcon(cat.label, cat.icon, cat.color)}
                  </div>
                  <span className="text-[10px] text-slate-600 font-medium truncate w-full">{cat.label}</span>
                  {isSelected && (
                    <div className="absolute top-1 right-1 bg-indigo-600 text-white rounded-full p-0.5">
                      <Check className="w-2.5 h-2.5" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Note Input */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">บันทึกเพิ่มเติม (ไม่บังคับ)</label>
          <input
            type="text"
            id="input-note"
            placeholder="เช่น ซื้อชาเย็นหอมๆ, ค่าซ่อมบำรุงรถ"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full bg-white border border-slate-100 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 transition-all text-slate-700 shadow-sm"
          />
        </div>

        {/* Errors */}
        {error && (
          <div className="p-3 bg-red-50 text-red-600 rounded-xl text-xs font-semibold text-center">
            {error}
          </div>
        )}

        {/* Quick Amounts selector on top of submit */}
        <div className="flex gap-2 py-1 justify-center">
          {['100', '500', '1000'].map(val => (
            <button
              key={val}
              type="button"
              id={`btn-quick-${val}`}
              onClick={() => setAmount(val)}
              className="px-3 py-1 bg-slate-50 hover:bg-slate-100 border border-slate-100 rounded-full text-xs font-medium text-slate-500 hover:text-slate-700 transition-colors cursor-pointer"
            >
              + {val} ฿
            </button>
          ))}
        </div>

        {/* Submit button */}
        <button
          type="submit"
          id="btn-form-submit"
          className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 active:scale-[0.99] text-white rounded-xl text-sm font-bold shadow-md shadow-indigo-100 transition-all mt-auto cursor-pointer flex items-center justify-center gap-1"
        >
          {transaction ? 'บันทึกการแก้ไข' : 'บันทึกรายการ'}
        </button>
      </form>
    </div>
  );
}
