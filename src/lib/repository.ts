/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  collection,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';
import { db, auth, OperationType, handleFirestoreError } from './firebase';
import { Transaction, TransactionType } from '../types';

// Storage Key for Guest mode
const LOCAL_STORAGE_KEY = 'wensoon_expense_tracker_guest_transactions';

// Static listener lists for Guest mode
let guestListeners: ((transactions: Transaction[]) => void)[] = [];

// Helper to get local storage transactions
function getGuestTransactions(): Transaction[] {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch (e) {
    console.error('Error reading guest data from localStorage', e);
    return [];
  }
}

// Helper to save guest transactions
function saveGuestTransactions(transactions: Transaction[]) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(transactions));
    notifyGuestListeners();
  } catch (e) {
    console.error('Error saving guest data to localStorage', e);
  }
}

// Notify guest listeners
function notifyGuestListeners() {
  const transactions = getGuestTransactions();
  // Sort by date (descending) then by createdAt (descending)
  const sorted = [...transactions].sort((a, b) => {
    const dateComp = b.date.localeCompare(a.date);
    if (dateComp !== 0) return dateComp;
    return b.createdAt.localeCompare(a.createdAt);
  });
  guestListeners.forEach(listener => listener(sorted));
}

// Prepopulate some realistic Thai-themed dummy data for the first-time guest user so they can immediately see how analysis works!
export function prepopulateGuestData() {
  const existing = localStorage.getItem(LOCAL_STORAGE_KEY);
  if (existing) return; // Already initialized or user cleared it

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = String(now.getMonth() + 1).padStart(2, '0');
  
  // Last month helper
  const lastMonthVal = now.getMonth() === 0 ? 11 : now.getMonth() - 1;
  const lastYearVal = now.getMonth() === 0 ? currentYear - 1 : currentYear;
  const lastMonth = String(lastMonthVal + 1).padStart(2, '0');

  const dummyData: Transaction[] = [
    // Current Month Transactions
    {
      id: 'g_t1',
      userId: 'guest',
      type: 'income',
      amount: 32000,
      category: 'เงินเดือน',
      date: `${currentYear}-${currentMonth}-01`,
      note: 'เงินเดือนประจำเดือน',
      createdAt: new Date(now.getTime() - 86400000 * 3).toISOString(),
      updatedAt: new Date(now.getTime() - 86400000 * 3).toISOString(),
    },
    {
      id: 'g_t2',
      userId: 'guest',
      type: 'expense',
      amount: 450,
      category: 'อาหารและเครื่องดื่ม',
      date: `${currentYear}-${currentMonth}-02`,
      note: 'ชาบูบุฟเฟต์กับเพื่อนร่วมงาน',
      createdAt: new Date(now.getTime() - 86400000 * 2).toISOString(),
      updatedAt: new Date(now.getTime() - 86400000 * 2).toISOString(),
    },
    {
      id: 'g_t3',
      userId: 'guest',
      type: 'expense',
      amount: 1200,
      category: 'ค่าที่พัก / บิล / สาธารณูปโภค',
      date: `${currentYear}-${currentMonth}-02`,
      note: 'ค่าน้ำค่าไฟคอนโด',
      createdAt: new Date(now.getTime() - 86400000 * 2).toISOString(),
      updatedAt: new Date(now.getTime() - 86400000 * 2).toISOString(),
    },
    {
      id: 'g_t4',
      userId: 'guest',
      type: 'expense',
      amount: 500,
      category: 'การเดินทาง / ค่าน้ำมัน',
      date: `${currentYear}-${currentMonth}-03`,
      note: 'เติมน้ำมันรถยนต์',
      createdAt: new Date(now.getTime() - 86400000 * 1).toISOString(),
      updatedAt: new Date(now.getTime() - 86400000 * 1).toISOString(),
    },
    {
      id: 'g_t5',
      userId: 'guest',
      type: 'expense',
      amount: 1590,
      category: 'ช้อปปิ้ง',
      date: `${currentYear}-${currentMonth}-03`,
      note: 'ซื้อรองเท้าวิ่งคู่ใหม่',
      createdAt: new Date(now.getTime() - 86400000 * 1).toISOString(),
      updatedAt: new Date(now.getTime() - 86400000 * 1).toISOString(),
    },
    {
      id: 'g_t6',
      userId: 'guest',
      type: 'income',
      amount: 2500,
      category: 'ธุรกิจ / ค้าขาย',
      date: `${currentYear}-${currentMonth}-04`,
      note: 'ขายของมือสองออนไลน์',
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    },
    {
      id: 'g_t7',
      userId: 'guest',
      type: 'expense',
      amount: 120,
      category: 'อาหารและเครื่องดื่ม',
      date: `${currentYear}-${currentMonth}-04`,
      note: 'กะเพราไข่ดาวและชาไทย',
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    },

    // Last Month Transactions
    {
      id: 'g_t8',
      userId: 'guest',
      type: 'income',
      amount: 32000,
      category: 'เงินเดือน',
      date: `${lastYearVal}-${lastMonth}-01`,
      note: 'เงินเดือนประจำเดือนที่แล้ว',
      createdAt: new Date(now.getTime() - 86400000 * 32).toISOString(),
      updatedAt: new Date(now.getTime() - 86400000 * 32).toISOString(),
    },
    {
      id: 'g_t9',
      userId: 'guest',
      type: 'expense',
      amount: 5000,
      category: 'ค่าที่พัก / บิล / สาธารณูปโภค',
      date: `${lastYearVal}-${lastMonth}-05`,
      note: 'ค่าเช่าห้องพัก',
      createdAt: new Date(now.getTime() - 86400000 * 30).toISOString(),
      updatedAt: new Date(now.getTime() - 86400000 * 30).toISOString(),
    },
    {
      id: 'g_t10',
      userId: 'guest',
      type: 'expense',
      amount: 1200,
      category: 'ช้อปปิ้ง',
      date: `${lastYearVal}-${lastMonth}-10`,
      note: 'เสื้อผ้าและครีมบำรุงผิว',
      createdAt: new Date(now.getTime() - 86400000 * 25).toISOString(),
      updatedAt: new Date(now.getTime() - 86400000 * 25).toISOString(),
    },
    {
      id: 'g_t11',
      userId: 'guest',
      type: 'expense',
      amount: 800,
      category: 'การเดินทาง / ค่าน้ำมัน',
      date: `${lastYearVal}-${lastMonth}-15`,
      note: 'บัตรรถไฟฟ้า MRT / BTS รายเดือน',
      createdAt: new Date(now.getTime() - 86400000 * 20).toISOString(),
      updatedAt: new Date(now.getTime() - 86400000 * 20).toISOString(),
    },
    {
      id: 'g_t12',
      userId: 'guest',
      type: 'expense',
      amount: 350,
      category: 'ความบันเทิง / พักผ่อน',
      date: `${lastYearVal}-${lastMonth}-20`,
      note: 'ตั๋วหนังและป๊อปคอร์น',
      createdAt: new Date(now.getTime() - 86400000 * 15).toISOString(),
      updatedAt: new Date(now.getTime() - 86400000 * 15).toISOString(),
    },
  ];

  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(dummyData));
}

// Subscribe to transactions
export function subscribeTransactions(
  isGuest: boolean,
  callback: (transactions: Transaction[]) => void
): () => void {
  if (isGuest) {
    guestListeners.push(callback);
    // Send immediate update
    const transactions = getGuestTransactions();
    // Sort
    const sorted = [...transactions].sort((a, b) => {
      const dateComp = b.date.localeCompare(a.date);
      if (dateComp !== 0) return dateComp;
      return b.createdAt.localeCompare(a.createdAt);
    });
    callback(sorted);

    return () => {
      guestListeners = guestListeners.filter(l => l !== callback);
    };
  } else {
    const user = auth.currentUser;
    if (!user) {
      callback([]);
      return () => {};
    }

    const path = 'transactions';
    const q = query(
      collection(db, path),
      where('userId', '==', user.uid),
      orderBy('date', 'desc'),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list: Transaction[] = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          // Map Firebase timestamps safely
          const createdAtStr = data.createdAt?.toDate 
            ? data.createdAt.toDate().toISOString() 
            : (data.createdAt || new Date().toISOString());
          const updatedAtStr = data.updatedAt?.toDate 
            ? data.updatedAt.toDate().toISOString() 
            : (data.updatedAt || new Date().toISOString());

          list.push({
            id: docSnap.id,
            userId: data.userId,
            type: data.type as TransactionType,
            amount: data.amount,
            category: data.category,
            date: data.date,
            note: data.note,
            createdAt: createdAtStr,
            updatedAt: updatedAtStr,
          });
        });
        callback(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, path);
      }
    );

    return unsubscribe;
  }
}

// Add a transaction
export async function addTransaction(
  isGuest: boolean,
  data: {
    type: TransactionType;
    amount: number;
    category: string;
    date: string;
    note?: string;
  }
): Promise<string> {
  if (isGuest) {
    const transactions = getGuestTransactions();
    const newId = 'guest_' + Math.random().toString(36).substr(2, 9);
    const newTx: Transaction = {
      id: newId,
      userId: 'guest',
      type: data.type,
      amount: data.amount,
      category: data.category,
      date: data.date,
      note: data.note || '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    transactions.push(newTx);
    saveGuestTransactions(transactions);
    return newId;
  } else {
    const user = auth.currentUser;
    if (!user) throw new Error('User not logged in');

    const path = 'transactions';
    // Generate a secure alphanumeric ID manually to prevent resource poisoning or issues in rule match
    const newId = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    const docRef = doc(db, path, newId);

    const payload = {
      userId: user.uid,
      type: data.type,
      amount: data.amount,
      category: data.category,
      date: data.date,
      note: data.note || '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      await setDoc(docRef, payload);
      return newId;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `${path}/${newId}`);
      throw error;
    }
  }
}

// Update a transaction
export async function updateTransaction(
  isGuest: boolean,
  id: string,
  data: {
    type: TransactionType;
    amount: number;
    category: string;
    date: string;
    note?: string;
  }
): Promise<void> {
  if (isGuest) {
    const transactions = getGuestTransactions();
    const index = transactions.findIndex(t => t.id === id);
    if (index !== -1) {
      transactions[index] = {
        ...transactions[index],
        type: data.type,
        amount: data.amount,
        category: data.category,
        date: data.date,
        note: data.note || '',
        updatedAt: new Date().toISOString(),
      };
      saveGuestTransactions(transactions);
    }
  } else {
    const path = 'transactions';
    const docRef = doc(db, path, id);
    try {
      await updateDoc(docRef, {
        type: data.type,
        amount: data.amount,
        category: data.category,
        date: data.date,
        note: data.note || '',
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `${path}/${id}`);
      throw error;
    }
  }
}

// Delete a transaction
export async function deleteTransaction(isGuest: boolean, id: string): Promise<void> {
  if (isGuest) {
    const transactions = getGuestTransactions();
    const filtered = transactions.filter(t => t.id !== id);
    saveGuestTransactions(filtered);
  } else {
    const path = 'transactions';
    const docRef = doc(db, path, id);
    try {
      await deleteDoc(docRef);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `${path}/${id}`);
      throw error;
    }
  }
}

// Export data as JSON string for backup/export feature
export function exportDataToJSON(isGuest: boolean): string {
  const transactions = isGuest ? getGuestTransactions() : []; // Note: for logged-in user we fetch in-component or query
  return JSON.stringify(transactions, null, 2);
}

// Import data from JSON backup (useful for syncing guest data to user later if desired)
export async function importDataFromJSON(isGuest: boolean, jsonStr: string): Promise<void> {
  try {
    const imported = JSON.parse(jsonStr);
    if (!Array.isArray(imported)) throw new Error('Data is not an array');
    
    if (isGuest) {
      const valid: Transaction[] = [];
      imported.forEach((item, index) => {
        if (item.type && item.amount && item.category && item.date) {
          valid.push({
            id: item.id || `g_imported_${index}_${Date.now()}`,
            userId: 'guest',
            type: item.type,
            amount: Number(item.amount),
            category: item.category,
            date: item.date,
            note: item.note || '',
            createdAt: item.createdAt || new Date().toISOString(),
            updatedAt: item.updatedAt || new Date().toISOString(),
          });
        }
      });
      saveGuestTransactions(valid);
    } else {
      // Create Firebase entries sequentially (or batch)
      for (const item of imported) {
        if (item.type && item.amount && item.category && item.date) {
          await addTransaction(false, {
            type: item.type,
            amount: Number(item.amount),
            category: item.category,
            date: item.date,
            note: item.note,
          });
        }
      }
    }
  } catch (error) {
    console.error('Failed to import backup JSON', error);
    throw new Error('รูปแบบไฟล์แบ็กอัปไม่ถูกต้อง');
  }
}

// Clear all guest data
export function clearAllGuestData() {
  localStorage.removeItem(LOCAL_STORAGE_KEY);
  notifyGuestListeners();
}
