/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { 
  User, LogOut, LogIn, HardDrive, Database, ShieldAlert,
  Download, Upload, Trash2, CheckCircle2, RotateCcw, Copy
} from 'lucide-react';
import { auth, googleProvider } from '../lib/firebase';
import { signInWithPopup, signOut } from 'firebase/auth';
import { clearAllGuestData, prepopulateGuestData, exportDataToJSON, importDataFromJSON } from '../lib/repository';

interface AccountSettingsProps {
  user: any; // firebase.User
  isGuest: boolean;
  onLogin: () => void;
  onLogout: () => void;
  onExitGuestMode: () => void;
}

export default function AccountSettings({
  user,
  isGuest,
  onLogin,
  onLogout,
  onExitGuestMode
}: AccountSettingsProps) {
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleGoogleLogin = async () => {
    try {
      setErrorMsg('');
      await signInWithPopup(auth, googleProvider);
      onLogin();
    } catch (error: any) {
      console.error('Google login failed', error);
      setErrorMsg('การเข้าสู่ระบบล้มเหลว กรุณาลองใหม่อีกครั้ง');
    }
  };

  const handleLogoutClick = async () => {
    try {
      setErrorMsg('');
      await signOut(auth);
      onLogout();
    } catch (error: any) {
      console.error('Sign out failed', error);
      setErrorMsg('เกิดข้อผิดพลาดในการออกจากระบบ');
    }
  };

  // Export backup JSON
  const handleExport = () => {
    try {
      const jsonStr = exportDataToJSON(isGuest);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `wensoon_backup_${isGuest ? 'guest' : 'user'}_${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      setSuccessMsg('ส่งออกไฟล์ข้อมูลสำรองสำเร็จแล้ว!');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (e) {
      setErrorMsg('ไม่สามารถส่งออกข้อมูลสำรองได้');
    }
  };

  // Import backup JSON
  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      setErrorMsg('');
      setSuccessMsg('');
      const file = e.target.files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = async (event) => {
        try {
          const content = event.target?.result as string;
          await importDataFromJSON(isGuest, content);
          setSuccessMsg('นำเข้าไฟล์ข้อมูลสำรองสำเร็จเรียบร้อย!');
          setTimeout(() => setSuccessMsg(''), 4000);
          if (fileInputRef.current) fileInputRef.current.value = '';
        } catch (err: any) {
          setErrorMsg(err.message || 'รูปแบบไฟล์นำเข้าไม่ถูกต้อง');
        }
      };
      reader.readAsText(file);
    } catch (err) {
      setErrorMsg('ล้มเหลวในการอ่านไฟล์สำรอง');
    }
  };

  // Reset Guest Data
  const handleReset = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    clearAllGuestData();
    setConfirmReset(false);
    setSuccessMsg('ล้างข้อมูลเรียบร้อยแล้ว');
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  // Populate Mock Data
  const handlePrepopulate = () => {
    prepopulateGuestData();
    setSuccessMsg('เพิ่มข้อมูลบัญชีทดลองตัวอย่างเรียบร้อยแล้ว!');
    setTimeout(() => setSuccessMsg(''), 3000);
    // Reload guest listeners by clicking tab refresh
    window.location.reload();
  };

  return (
    <div className="pb-24 pt-4 max-w-md mx-auto px-4 space-y-6">
      <div className="text-center">
        <h2 className="text-lg font-bold text-slate-800">จัดการบัญชีและข้อมูล</h2>
        <p className="text-xs text-slate-400 mt-1">ตั้งค่าความปลอดภัยและการสำรองรายรับ-รายจ่าย</p>
      </div>

      {/* Account Info Cards */}
      {isGuest ? (
        <div className="bg-gradient-to-tr from-amber-50 to-orange-50 border border-amber-200 rounded-3xl p-5 space-y-4">
          <div className="flex gap-3">
            <div className="p-2.5 bg-amber-500/10 text-amber-600 rounded-xl flex-shrink-0 h-fit">
              <HardDrive className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-amber-950">โหมดบัญชีทดลอง (Guest Mode)</h3>
              <p className="text-[10px] text-slate-600 leading-relaxed mt-1 font-medium">
                ข้อมูลทั้งหมดจะถูกบันทึกไว้ในเบราว์เซอร์เครื่องนี้เท่านั้น (LocalStorage) จะไม่ซิงค์ไปยังคลาวด์ หากต้องการใช้ทุกอุปกรณ์ให้เข้าสู่ระบบด้วย Google
              </p>
            </div>
          </div>

          <div className="pt-2 border-t border-amber-200/50 flex gap-2">
            <button
              id="btn-login-google-guest"
              onClick={handleGoogleLogin}
              className="flex-1 py-2 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-100 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              เข้าสู่ระบบด้วย Google
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-4">
            <div className="relative">
              {user?.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || 'User Profile'}
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-2xl border border-slate-100 object-cover"
                />
              ) : (
                <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-500 flex items-center justify-center">
                  <User className="w-6 h-6" />
                </div>
              )}
              <div className="absolute -bottom-1 -right-1 bg-emerald-500 border-2 border-white rounded-full w-4 h-4 flex items-center justify-center" />
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="text-xs font-bold text-slate-800 truncate">
                {user?.displayName || 'ผู้ใช้งาน Google'}
              </h3>
              <p className="text-[10px] text-slate-400 truncate mt-0.5 font-medium">
                {user?.email || ''}
              </p>
            </div>
          </div>

          {/* Connected Firestore details */}
          <div className="p-3 bg-slate-50 rounded-xl flex items-center justify-between text-[10px] text-slate-500 font-medium">
            <div className="flex items-center gap-2">
              <Database className="w-3.5 h-3.5 text-indigo-500" />
              <span>ฐานข้อมูล: Cloud Firestore (Active)</span>
            </div>
            <span className="bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-md font-semibold">โครงการ wensoon</span>
          </div>

          <button
            id="btn-logout"
            onClick={handleLogoutClick}
            className="w-full py-2.5 border border-slate-100 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-100 rounded-xl text-xs font-bold transition-all text-slate-500 cursor-pointer flex items-center justify-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            ออกจากระบบบัญชี Google
          </button>
        </div>
      )}

      {/* Success/Error Alerts */}
      {successMsg && (
        <div className="p-3 bg-emerald-50 text-emerald-700 rounded-2xl text-xs font-semibold text-center flex items-center justify-center gap-1.5">
          <CheckCircle2 className="w-4 h-4" />
          <span>{successMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="p-3 bg-rose-50 text-rose-700 rounded-2xl text-xs font-semibold text-center flex items-center justify-center gap-1.5">
          <ShieldAlert className="w-4 h-4" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Backup and Data Management Section */}
      <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-sm space-y-4">
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">ระบบการสำรองและกู้คืนข้อมูล</h3>
        
        <div className="grid grid-cols-2 gap-3">
          <button
            id="btn-export-backup"
            onClick={handleExport}
            className="p-3 bg-slate-50 hover:bg-indigo-50/50 border border-slate-100 hover:border-indigo-100 text-slate-600 hover:text-indigo-600 rounded-2xl flex flex-col items-center justify-center gap-1.5 text-center transition-all cursor-pointer"
          >
            <Download className="w-5 h-5 text-indigo-500" />
            <span className="text-[10px] font-bold">ส่งออกข้อมูลสำรอง</span>
            <span className="text-[9px] text-slate-400 font-medium leading-none">ดาวน์โหลดไฟล์ JSON</span>
          </button>

          <button
            id="btn-import-trigger"
            onClick={() => fileInputRef.current?.click()}
            className="p-3 bg-slate-50 hover:bg-indigo-50/50 border border-slate-100 hover:border-indigo-100 text-slate-600 hover:text-indigo-600 rounded-2xl flex flex-col items-center justify-center gap-1.5 text-center transition-all cursor-pointer"
          >
            <Upload className="w-5 h-5 text-indigo-500" />
            <span className="text-[10px] font-bold">นำเข้าข้อมูลสำรอง</span>
            <span className="text-[9px] text-slate-400 font-medium leading-none">อัปโหลดไฟล์ JSON</span>
          </button>
        </div>

        {/* Hidden File Input for Import */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleImport}
          accept=".json"
          className="hidden"
        />
      </div>

      {/* Guest Mode Management (Only shown for guest) */}
      {isGuest && (
        <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-sm space-y-4">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">เครื่องมือทดสอบบัญชีทดลอง</h3>
          
          <div className="space-y-3">
            <button
              id="btn-populate-data"
              onClick={handlePrepopulate}
              className="w-full py-2.5 bg-slate-50 hover:bg-indigo-50 hover:text-indigo-600 rounded-xl text-xs font-bold transition-all text-slate-600 cursor-pointer flex items-center justify-center gap-1.5 border border-slate-100 hover:border-indigo-100"
            >
              <RotateCcw className="w-4 h-4 text-indigo-500" />
              เตรียมชุดข้อมูลเริ่มต้นสำหรับการทดสอบ
            </button>

            {confirmReset ? (
              <div className="p-3 border border-red-200 bg-red-50 rounded-2xl space-y-2 text-center">
                <p className="text-[10px] text-red-700 font-bold leading-relaxed">
                  คุณแน่ใจหรือไม่ว่าต้องการล้างข้อมูลรายรับรายจ่ายทั้งหมดของคุณ? การกระทำนี้ไม่สามารถย้อนกลับได้!
                </p>
                <div className="flex gap-2">
                  <button
                    id="btn-confirm-reset"
                    onClick={handleReset}
                    className="flex-1 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-[10px] font-bold cursor-pointer"
                  >
                    ใช่ ลบทั้งหมด
                  </button>
                  <button
                    id="btn-cancel-reset"
                    onClick={() => setConfirmReset(false)}
                    className="flex-1 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl text-[10px] font-bold cursor-pointer"
                  >
                    ยกเลิก
                  </button>
                </div>
              </div>
            ) : (
              <button
                id="btn-clear-guest-trigger"
                onClick={handleReset}
                className="w-full py-2.5 bg-white hover:bg-red-50 text-rose-500 hover:text-rose-600 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 border border-slate-100 hover:border-red-100"
              >
                <Trash2 className="w-4 h-4" />
                ล้างข้อมูลการจำลองทั้งหมดในเครื่องนี้
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
