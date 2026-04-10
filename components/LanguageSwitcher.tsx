'use client';

import { useLanguage } from '@/context/LanguageContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Globe } from 'lucide-react';

export default function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage();

  return (
    <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
      <button
        onClick={() => setLanguage('km')}
        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
          language === 'km' 
            ? 'bg-white dark:bg-slate-700 text-primary shadow-sm' 
            : 'text-slate-500 hover:text-slate-700'
        }`}
      >
        <span className="text-base">🇰🇭</span>
        KH
      </button>
      <button
        onClick={() => setLanguage('en')}
        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
          language === 'en' 
            ? 'bg-white dark:bg-slate-700 text-primary shadow-sm' 
            : 'text-slate-500 hover:text-slate-700'
        }`}
      >
        <span className="text-base">🇺🇸</span>
        EN
      </button>
    </div>
  );
}
