/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Home, PieChart, Plus, User } from 'lucide-react';

interface NavbarProps {
  activeTab: 'home' | 'analytics' | 'add' | 'profile';
  setActiveTab: (tab: 'home' | 'analytics' | 'add' | 'profile') => void;
}

export default function Navbar({ activeTab, setActiveTab }: NavbarProps) {
  const tabs = [
    { id: 'home', label: 'หน้าแรก', icon: Home },
    { id: 'analytics', label: 'วิเคราะห์', icon: PieChart },
    { id: 'add', label: 'บันทึก', icon: Plus, isFab: true },
    { id: 'profile', label: 'บัญชี', icon: User },
  ] as const;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-slate-100 shadow-xl pb-safe-bottom">
      <div className="max-w-md mx-auto px-6 h-16 flex items-center justify-between">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          if (tab.isFab) {
            return (
              <button
                key={tab.id}
                id="btn-nav-add"
                onClick={() => setActiveTab('add')}
                className="relative -top-5 flex items-center justify-center w-14 h-14 bg-gradient-to-tr from-indigo-600 to-indigo-500 rounded-full text-white shadow-lg shadow-indigo-200 active:scale-95 transition-transform cursor-pointer"
              >
                <Plus className="w-7 h-7" />
              </button>
            );
          }

          return (
            <button
              key={tab.id}
              id={`btn-nav-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              className="flex flex-col items-center justify-center flex-1 h-full py-1 cursor-pointer"
            >
              <div
                className={`flex flex-col items-center gap-1 transition-all duration-200 ${
                  isActive
                    ? 'text-indigo-600 font-medium'
                    : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'scale-110' : ''}`} />
                <span className="text-[10px] tracking-wide">{tab.label}</span>
              </div>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
