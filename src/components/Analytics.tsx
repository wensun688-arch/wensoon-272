/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { 
  TrendingUp, TrendingDown, PieChart, Info, Calendar, ArrowRight, Sparkles 
} from 'lucide-react';
import { Transaction, INCOME_CATEGORIES, EXPENSE_CATEGORIES, CategorySummary } from '../types';

interface AnalyticsProps {
  transactions: Transaction[];
  selectedMonth: string; // YYYY-MM
  setSelectedMonth: (month: string) => void;
}

export default function Analytics({ transactions, selectedMonth, setSelectedMonth }: AnalyticsProps) {
  const [analysisType, setAnalysisType] = useState<'expense' | 'income'>('expense');
  const [activeCategoryIndex, setActiveCategoryIndex] = useState<number | null>(null);

  // Switch month helper
  const getThaiMonthYear = (yearMonthStr: string) => {
    const [yearStr, monthStr] = yearMonthStr.split('-');
    const year = parseInt(yearStr);
    const monthIndex = parseInt(monthStr) - 1;
    const months = [
      'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
      'กรกรฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
    ];
    return `${months[monthIndex]} ${year + 543}`;
  };

  // Filter transactions for current month
  const monthlyTransactions = transactions.filter(tx => tx.date.startsWith(selectedMonth));

  // Compute overall stats
  const totalIncome = monthlyTransactions
    .filter(tx => tx.type === 'income')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const totalExpense = monthlyTransactions
    .filter(tx => tx.type === 'expense')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const totalSelected = analysisType === 'expense' ? totalExpense : totalIncome;

  // Aggregate by category
  const categoryMap: { [cat: string]: number } = {};
  monthlyTransactions
    .filter(tx => tx.type === analysisType)
    .forEach((tx) => {
      categoryMap[tx.category] = (categoryMap[tx.category] || 0) + tx.amount;
    });

  // Category Configuration Mapper
  const getCategoryColor = (label: string) => {
    const all = [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES];
    const found = all.find(c => c.label === label);
    return found ? found.color : '#6B7280';
  };

  // Build the list of category summaries sorted by highest amount
  const categorySummaries: CategorySummary[] = Object.keys(categoryMap)
    .map((catName) => {
      const amount = categoryMap[catName];
      const percentage = totalSelected > 0 ? (amount / totalSelected) * 100 : 0;
      return {
        category: catName,
        amount,
        percentage,
        color: getCategoryColor(catName),
      };
    })
    .sort((a, b) => b.amount - a.amount);

  // Custom SVG Donut Chart Math
  const radius = 50;
  const strokeWidth = 14;
  const circumference = 2 * Math.PI * radius; // ~314.16
  let accumulatedPercent = 0;

  // Render SVG segments
  const svgSegments = categorySummaries.map((cat, idx) => {
    const percentage = cat.percentage;
    if (percentage <= 0) return null;

    const strokeDasharray = `${(percentage / 100) * circumference} ${circumference}`;
    const strokeDashoffset = -((accumulatedPercent / 100) * circumference);
    accumulatedPercent += percentage;

    // Highlight sector on hover/click
    const isFocused = activeCategoryIndex === idx;
    const currentStrokeWidth = isFocused ? strokeWidth + 2 : strokeWidth;

    return (
      <circle
        key={cat.category}
        cx="70"
        cy="70"
        r={radius}
        fill="transparent"
        stroke={cat.color}
        strokeWidth={currentStrokeWidth}
        strokeDasharray={strokeDasharray}
        strokeDashoffset={strokeDashoffset}
        transform="rotate(-90 70 70)" // Start at top 12 o'clock
        className="transition-all duration-300 cursor-pointer origin-center hover:scale-105"
        onClick={() => setActiveCategoryIndex(isFocused ? null : idx)}
        onMouseEnter={() => setActiveCategoryIndex(idx)}
        onMouseLeave={() => setActiveCategoryIndex(null)}
      />
    );
  });

  // Savings rate calculation
  const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpense) / totalIncome) * 100 : 0;

  // Analysis message in Thai
  const getSavingsAnalysis = () => {
    if (totalIncome === 0 && totalExpense === 0) {
      return 'ยังไม่มีการบันทึกรายการสำหรับเดือนนี้ บันทึกรายการเพื่อรับการวิเคราะห์';
    }
    if (totalIncome === 0) {
      return 'มีแต่รายจ่าย ไม่มีรายรับสำหรับเดือนนี้ ลองหาแหล่งรายได้เพิ่มเติมเพื่อความสมดุลทางการเงิน';
    }
    if (savingsRate < 0) {
      return 'รายจ่ายของคุณเกินกว่ารายรับ! ควรลดทอนค่าใช้จ่ายในส่วนที่ไม่จำเป็นลงเพื่อความปลอดภัยทางการเงิน';
    }
    if (savingsRate >= 30) {
      return 'ยอดเยี่ยมมาก! อัตราการออมของคุณอยู่ในเกณฑ์ดีเยี่ยม (เกิน 30%) รักษาระดับนี้ไว้เพื่อสะสมเงินทุนสำรอง';
    }
    if (savingsRate >= 10) {
      return 'เกณฑ์ดี! คุณมีอัตราการออมที่สมเหตุสมผล ลองหาช่องทางเพิ่มรายได้หรือลดรายจ่ายเพื่อเพิ่มการสะสมเงิน';
    }
    return 'คุณออมเงินได้ต่ำกว่า 10% ของรายรับ ควรปรับแผนค่าช้อปปิ้งหรือความบันเทิงเพื่อความมั่นคง';
  };

  return (
    <div className="pb-24 pt-4 max-w-md mx-auto px-4 space-y-6">
      {/* Title */}
      <div className="text-center">
        <h2 className="text-lg font-bold text-slate-800">วิเคราะห์ข้อมูลการเงิน</h2>
        <p className="text-xs text-slate-400 mt-1">สรุปข้อมูลประจำเดือน {getThaiMonthYear(selectedMonth)}</p>
      </div>

      {/* Selector and Filter Type */}
      <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
        <button
          id="btn-analytic-expense"
          onClick={() => {
            setAnalysisType('expense');
            setActiveCategoryIndex(null);
          }}
          className={`py-2.5 text-center text-xs font-semibold rounded-lg transition-all cursor-pointer ${
            analysisType === 'expense'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          วิเคราะห์รายจ่าย
        </button>
        <button
          id="btn-analytic-income"
          onClick={() => {
            setAnalysisType('income');
            setActiveCategoryIndex(null);
          }}
          className={`py-2.5 text-center text-xs font-semibold rounded-lg transition-all cursor-pointer ${
            analysisType === 'income'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          วิเคราะห์รายรับ
        </button>
      </div>

      {/* SVG Donut Display and Visual Circle */}
      {totalSelected > 0 ? (
        <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm flex flex-col items-center space-y-5">
          <div className="relative w-[150px] h-[150px]">
            <svg width="140" height="140" className="w-full h-full">
              {/* Background grey circle */}
              <circle
                cx="70"
                cy="70"
                r={radius}
                fill="transparent"
                stroke="#F1F5F9"
                strokeWidth={strokeWidth}
              />
              {svgSegments}
            </svg>

            {/* Inner Content of Donut */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none p-4">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                {activeCategoryIndex !== null
                  ? categorySummaries[activeCategoryIndex].category
                  : `รวม${analysisType === 'expense' ? 'รายจ่าย' : 'รายรับ'}`}
              </span>
              <span className="text-sm font-extrabold text-slate-700 mt-0.5 truncate max-w-full">
                ฿
                {activeCategoryIndex !== null
                  ? categorySummaries[activeCategoryIndex].amount.toLocaleString('th-TH')
                  : totalSelected.toLocaleString('th-TH')}
              </span>
              <span className="text-[10px] text-indigo-500 font-semibold">
                {activeCategoryIndex !== null
                  ? `${categorySummaries[activeCategoryIndex].percentage.toFixed(1)}%`
                  : '100%'}
              </span>
            </div>
          </div>

          <p className="text-[10px] text-slate-400 text-center font-medium">
            💡 แตะหรือนำเมาส์ไปชี้ที่หมวดหมู่เพื่อดูสัดส่วนเปอร์เซ็นต์
          </p>
        </div>
      ) : (
        <div className="bg-white border border-slate-100 rounded-3xl p-10 text-center space-y-2.5 shadow-sm">
          <PieChart className="w-10 h-10 text-slate-200 mx-auto" />
          <div className="text-xs font-bold text-slate-500">ไม่มีสถิติสำหรับประเภทนี้</div>
          <p className="text-[10px] text-slate-400 leading-relaxed">
            ยังไม่มีรายการ{analysisType === 'expense' ? 'รายจ่าย' : 'รายรับ'}ในเดือนนี้ คุณสามารถเริ่มป้อนรายรับ-รายจ่ายที่หน้าแรกเพื่อวิเคราะห์ข้อมูล
          </p>
        </div>
      )}

      {/* Category Breakdowns List */}
      {categorySummaries.length > 0 && (
        <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-sm space-y-4">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">สัดส่วนตามหมวดหมู่</h3>

          <div className="space-y-4">
            {categorySummaries.map((cat, idx) => {
              const isFocused = activeCategoryIndex === idx;
              return (
                <div
                  key={cat.category}
                  className={`space-y-1.5 transition-all p-1.5 rounded-xl ${
                    isFocused ? 'bg-slate-50' : 'bg-transparent'
                  }`}
                  onMouseEnter={() => setActiveCategoryIndex(idx)}
                  onMouseLeave={() => setActiveCategoryIndex(null)}
                >
                  <div className="flex justify-between items-center text-xs">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: cat.color }}
                      />
                      <span className="font-bold text-slate-700">{cat.category}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-extrabold text-slate-700">฿{cat.amount.toLocaleString('th-TH')}</span>
                      <span className="text-[10px] text-slate-400 font-medium ml-1.5">
                        ({cat.percentage.toFixed(1)}%)
                      </span>
                    </div>
                  </div>

                  {/* Custom progress bar */}
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        backgroundColor: cat.color,
                        width: `${cat.percentage}%`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* AI or Algorithmic Savings Advice Box */}
      <div className="relative overflow-hidden bg-gradient-to-r from-indigo-50 to-blue-50 border border-indigo-100 rounded-3xl p-5 shadow-sm">
        <div className="absolute right-3 top-3 opacity-20">
          <Sparkles className="w-12 h-12 text-indigo-500" />
        </div>
        <div className="flex gap-3">
          <div className="p-2 bg-indigo-600/10 text-indigo-600 rounded-xl flex-shrink-0 h-fit">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-indigo-950">คำแนะนำและการออมสุทธิ</h4>
            <div className="text-xs font-extrabold text-indigo-900 pt-0.5">
              อัตราการออมเดือนนี้: {totalIncome > 0 ? `${savingsRate.toFixed(1)}%` : '0%'}
            </div>
            <p className="text-[10px] text-slate-600 leading-relaxed font-medium pt-1">
              {getSavingsAnalysis()}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
