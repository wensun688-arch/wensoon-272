/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { LogIn, Sparkles, Wallet, Coins, PieChart, ShieldCheck } from 'lucide-react';
import { auth, googleProvider } from '../lib/firebase';
import { signInWithPopup } from 'firebase/auth';

interface LoginScreenProps {
  onLoginSuccess: () => void;
  onEnterGuestMode: () => void;
}

export default function LoginScreen({ onLoginSuccess, onEnterGuestMode }: LoginScreenProps) {
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGoogleLogin = async () => {
    try {
      setLoading(true);
      setErrorMsg('');
      await signInWithPopup(auth, googleProvider);
      onLoginSuccess();
    } catch (error: any) {
      console.error('Google login failed', error);
      setErrorMsg('การเข้าสู่ระบบล้มเหลว กรุณาลองใหม่อีกครั้ง');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center px-4 py-8 max-w-md mx-auto relative overflow-hidden">
      {/* Decorative Blur Backgrounds */}
      <div className="absolute top-1/4 -left-12 w-48 h-48 bg-indigo-300/20 rounded-full blur-2xl" />
      <div className="absolute bottom-1/4 -right-12 w-48 h-48 bg-emerald-300/20 rounded-full blur-2xl" />

      {/* Main Container */}
      <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-xl relative z-10 space-y-8 flex flex-col">
        {/* App Logo & Header */}
        <div className="text-center space-y-3 pt-4">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-indigo-600 rounded-2xl text-white shadow-lg shadow-indigo-100 mb-2">
            <Wallet className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">
            ระบบจัดการรายรับรายจ่าย
          </h1>
          <p className="text-xs text-slate-400 max-w-xs mx-auto">
            วางแผนทางการเงินอย่างชาญฉลาด คล่องตัว และปลอดภัย
          </p>
        </div>

        {/* Core Features list */}
        <div className="space-y-4 py-2 border-y border-slate-50">
          <div className="flex gap-3 items-start">
            <div className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg flex-shrink-0">
              <Coins className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-slate-700">บันทึกรายรับรายจ่ายรวดเร็ว</h3>
              <p className="text-[10px] text-slate-400 mt-0.5">แบ่งตามหมวดหมู่อาหาร ท่องเที่ยว ช้อปปิ้ง ชาบู บิล ค่าน้ำค่าไฟ ฯลฯ</p>
            </div>
          </div>

          <div className="flex gap-3 items-start">
            <div className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg flex-shrink-0">
              <PieChart className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-slate-700">วิเคราะห์ข้อมูลรายเดือน</h3>
              <p className="text-[10px] text-slate-400 mt-0.5">แสดงผลด้วยแผนภูมิวินโดนัท และคำนวณอัตราการออมสุทธิให้คุณทันที</p>
            </div>
          </div>

          <div className="flex gap-3 items-start">
            <div className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg flex-shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-slate-700">เก็บข้อมูลบนระบบ Firebase Cloud</h3>
              <p className="text-[10px] text-slate-400 mt-0.5">ซิงค์ประวัติข้ามแพลตฟอร์มได้อย่างรวดเร็วและปลอดภัยภายใต้โครงการ wensoon</p>
            </div>
          </div>
        </div>

        {/* Buttons and Actions */}
        <div className="space-y-3.5 pt-2">
          {/* Main Google Login */}
          <button
            id="btn-login-google-landing"
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-100 active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            {loading ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบด้วยบัญชี Google'}
          </button>

          {/* Guest / Demo Mode Button */}
          <button
            id="btn-enter-guest-landing"
            onClick={onEnterGuestMode}
            disabled={loading}
            className="w-full py-3 px-4 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-xl text-xs font-bold transition-all border border-slate-100 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-amber-500" />
            ใช้งานบัญชีทดลอง (ไม่ต้องล็อกอิน)
          </button>
        </div>

        {errorMsg && (
          <div className="p-3 bg-rose-50 text-rose-600 rounded-xl text-xs font-semibold text-center leading-relaxed">
            {errorMsg}
          </div>
        )}
      </div>

      {/* Footer credits */}
      <div className="text-center mt-6 text-[10px] text-slate-400 font-medium">
        จัดเก็บข้อมูลปลอดภัยบน Firebase Cloud &bull; รองรับมือถือ 100%
      </div>
    </div>
  );
}
