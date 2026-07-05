/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from './lib/firebase';
import { 
  subscribeTransactions, addTransaction, updateTransaction, 
  deleteTransaction, prepopulateGuestData 
} from './lib/repository';
import { Transaction } from './types';

// Components
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import Analytics from './components/Analytics';
import TransactionForm from './components/TransactionForm';
import AccountSettings from './components/AccountSettings';
import LoginScreen from './components/LoginScreen';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [isGuest, setIsGuest] = useState<boolean>(() => {
    // Check if user was previously in guest mode during this browser session
    return localStorage.getItem('wensoon_guest_session') === 'true';
  });
  const [authLoading, setAuthLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'home' | 'analytics' | 'add' | 'profile'>('home');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [selectedMonth, setSelectedMonth] = useState<string>(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  // Monitor Google Auth State
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        // If logged in, turn off guest mode
        setIsGuest(false);
        localStorage.removeItem('wensoon_guest_session');
      }
      setAuthLoading(false);
    });
    return unsubscribe;
  }, []);

  // Prepopulate guest data if Guest mode is selected and local storage is empty
  useEffect(() => {
    if (isGuest) {
      prepopulateGuestData();
    }
  }, [isGuest]);

  // Subscribe to Transaction List (Real-time sync!)
  useEffect(() => {
    if (authLoading) return;
    
    // Only subscribe if logged in or in guest mode
    if (user || isGuest) {
      const unsubscribe = subscribeTransactions(isGuest, (list) => {
        setTransactions(list);
      });
      return unsubscribe;
    } else {
      setTransactions([]);
    }
  }, [user, isGuest, authLoading]);

  // Handle Enter Guest mode
  const handleEnterGuestMode = () => {
    setIsGuest(true);
    localStorage.setItem('wensoon_guest_session', 'true');
    setActiveTab('home');
  };

  // Exit Guest Mode
  const handleExitGuestMode = () => {
    setIsGuest(false);
    localStorage.removeItem('wensoon_guest_session');
  };

  // Log in callback
  const handleLoginSuccess = () => {
    setIsGuest(false);
    localStorage.removeItem('wensoon_guest_session');
    setActiveTab('home');
  };

  // Form submit (Add or Edit)
  const handleFormSubmit = async (data: {
    type: 'income' | 'expense';
    amount: number;
    category: string;
    date: string;
    note?: string;
  }) => {
    try {
      if (editingTransaction) {
        // Update existing transaction
        await updateTransaction(isGuest, editingTransaction.id, data);
        setEditingTransaction(null);
      } else {
        // Add new transaction
        await addTransaction(isGuest, data);
      }
      // Redirect back to home
      setActiveTab('home');
    } catch (error) {
      console.error('Failed to save transaction', error);
    }
  };

  // Trigger editing modal
  const handleEditTrigger = (tx: Transaction) => {
    setEditingTransaction(tx);
    setActiveTab('add');
  };

  // Delete transaction
  const handleDeleteTrigger = async (id: string) => {
    const confirmed = window.confirm('คุณต้องการลบรายการนี้ใช่หรือไม่?');
    if (!confirmed) return;
    
    try {
      await deleteTransaction(isGuest, id);
    } catch (error) {
      console.error('Failed to delete transaction', error);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="relative flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-indigo-600/20 border-t-indigo-600 rounded-full animate-spin" />
          <span className="text-xs font-bold text-slate-500">กำลังโหลดระบบ...</span>
        </div>
      </div>
    );
  }

  // Not logged in & not in guest mode -> Show welcome / auth screen
  if (!user && !isGuest) {
    return (
      <LoginScreen
        onLoginSuccess={handleLoginSuccess}
        onEnterGuestMode={handleEnterGuestMode}
      />
    );
  }

  // Render correct content body based on tab
  const renderContent = () => {
    switch (activeTab) {
      case 'home':
        return (
          <Dashboard
            transactions={transactions}
            onEditTransaction={handleEditTrigger}
            onDeleteTransaction={handleDeleteTrigger}
            onAddTransactionClick={() => {
              setEditingTransaction(null);
              setActiveTab('add');
            }}
            selectedMonth={selectedMonth}
            setSelectedMonth={setSelectedMonth}
          />
        );
      case 'analytics':
        return (
          <Analytics
            transactions={transactions}
            selectedMonth={selectedMonth}
            setSelectedMonth={setSelectedMonth}
          />
        );
      case 'add':
        return (
          <TransactionForm
            transaction={editingTransaction}
            onSubmit={handleFormSubmit}
            onCancel={() => {
              setEditingTransaction(null);
              setActiveTab('home');
            }}
          />
        );
      case 'profile':
        return (
          <AccountSettings
            user={user}
            isGuest={isGuest}
            onLogin={handleLoginSuccess}
            onLogout={() => {
              setUser(null);
              setIsGuest(false);
            }}
            onExitGuestMode={handleExitGuestMode}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* App Container */}
      <main className="flex-1 overflow-y-auto pb-20">
        {renderContent()}
      </main>

      {/* Persistent Navigation (Except when active tab is adding/editing to avoid clutter) */}
      {activeTab !== 'add' && (
        <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />
      )}
    </div>
  );
}
