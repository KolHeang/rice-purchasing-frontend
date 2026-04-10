'use client';

import React from 'react';
import { useLanguage } from '@/context/LanguageContext';

interface Purchase {
  id: string;
  farmer: { name: string };
  riceVariety: { name: string };
  grossWeight: number;
  tareWeight: number;
  moistureContent: number;
  impurityLevel: number;
  unitPrice: number;
  finalWeight: number;
  totalAmount: number;
  purchaseDate: string;
  agent: { fullName: string };
}

export default function InvoiceTemplate({ purchase }: { purchase: Purchase | null }) {
  const { language } = useLanguage();

  if (!purchase) return null;

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const months = [
      'មេសា', 'ឧសភា', 'មិថុនា', 'កក្កដា', 'សីហា', 'កញ្ញា', 'តុលា', 'វិច្ឆិកា', 'ធ្នូ', 'មករា', 'កុម្ភៈ', 'មីនា'
    ];
    // This is a simple mapper, but Intl is better if locale is set
    return date.toLocaleDateString('km-KH', { day: '2-digit', month: 'long', year: 'numeric' });
  };

  const netWeight = Number(purchase.grossWeight) - Number(purchase.tareWeight);
  const moistureDeductionPercent = Number(purchase.moistureContent) > 14 ? Number(purchase.moistureContent) - 14 : 0;

  return (
    <div id="printable-invoice" className="p-8 bg-white text-slate-900 font-sans max-w-xl mx-auto border border-slate-200">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-xl font-black mb-1">វិក្កយបត្រទិញស្រូវ</h1>
        <h2 className="text-lg font-bold text-slate-600">(Rice Purchase Receipt)</h2>
      </div>

      {/* Info Section */}
      <div className="space-y-3 mb-6">
        <div className="flex">
          <span className="w-32 font-bold">លេខ (No.):</span>
          <span className="font-mono">INV-{purchase.id.slice(0, 6).toUpperCase()}</span>
        </div>
        <div className="flex">
          <span className="w-32 font-bold">ឈ្មោះកសិករ:</span>
          <span className="font-bold text-lg">{purchase.farmer.name}</span>
        </div>
        <div className="flex">
          <span className="w-32 font-bold">កាលបរិច្ឆេទ:</span>
          <span>{formatDate(purchase.purchaseDate)}</span>
        </div>
        <div className="flex">
          <span className="w-32 font-bold">ប្រភេទស្រូវ:</span>
          <span className="font-bold">{purchase.riceVariety.name}</span>
        </div>
        <div className="flex">
          <span className="w-32 font-bold">តម្លៃ/គីឡូ:</span>
          <span className="font-black text-indigo-600">{Number(purchase.unitPrice).toLocaleString()} រៀល</span>
        </div>
      </div>

      <div className="border-t border-dashed border-slate-300 my-6"></div>

      {/* Weights Section */}
      <div className="space-y-3 mb-6">
        <div className="flex justify-between">
          <span className="font-bold">ទម្ងន់សរុប (Gross):</span>
          <span className="font-bold">{Number(purchase.grossWeight).toLocaleString()} គីឡូក្រាម</span>
        </div>
        <div className="flex justify-between text-slate-600">
          <span>ទម្ងន់បាវ/ឡាន (Tare):</span>
          <span>-{Number(purchase.tareWeight).toLocaleString()} គីឡូក្រាម</span>
        </div>
        <div className="flex justify-between text-rose-600 italic">
          <span>សំណើម (Moisture):</span>
          <span>{purchase.moistureContent}% (ដក {moistureDeductionPercent.toFixed(1)}%)</span>
        </div>
        <div className="flex justify-between text-rose-600 italic">
          <span>ភាពមិនស្អាត (Impurity):</span>
          <span>{purchase.impurityLevel}%</span>
        </div>
        <div className="flex justify-between pt-3 mt-3 border-t border-slate-100 font-black text-lg">
          <span>ទម្ងន់សុទ្ធ (Net Weight):</span>
          <span className="text-emerald-600">{Number(purchase.finalWeight).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} គីឡូក្រាម</span>
        </div>
      </div>

      <div className="border-t border-dashed border-slate-300 my-6"></div>

      {/* Total Section */}
      <div className="flex justify-between items-center bg-slate-50 p-6 rounded-2xl border border-slate-100">
        <span className="text-lg font-black uppercase">ទឹកប្រាក់សរុប (Total):</span>
        <span className="text-3xl font-black text-slate-900 underline decoration-double decoration-indigo-500 underline-offset-8">
          {Number(purchase.totalAmount).toLocaleString()} រៀល
        </span>
      </div>

      {/* Footer */}
      <div className="mt-16 flex justify-between px-4">
        <div className="text-center">
          <div className="w-32 border-b border-slate-300 mb-2"></div>
          <p className="text-xs font-bold text-slate-400 uppercase">Farmer Signature</p>
        </div>
        <div className="text-center">
          <div className="w-32 border-b border-slate-300 mb-2"></div>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Agent: {purchase.agent.fullName}</p>
        </div>
      </div>
      
      <p className="mt-12 text-[10px] text-center text-slate-400 uppercase tracking-[0.2em] font-medium">
        Generated by RICE CRM Management System
      </p>
    </div>
  );
}
