'use client';

import { useEffect, useState, useMemo } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { useLanguage } from '@/context/LanguageContext';
import api from '@/lib/api';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  Search, 
  ShoppingBag, 
  Loader2,
  Calculator,
  ArrowRight,
  Wheat,
  User,
  Scale,
  X,
  Pencil,
  Trash2,
  AlertCircle,
  Printer
} from 'lucide-react';
import InvoiceTemplate from '@/components/InvoiceTemplate';

interface Farmer { id: string; name: string; }
interface Variety { id: string; name: string; basePrice: number; }
interface Purchase {
  id: string;
  farmer: Farmer;
  riceVariety: Variety;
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

export default function PurchasesPage() {
  const { t, language } = useLanguage();
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [farmers, setFarmers] = useState<Farmer[]>([]);
  const [varieties, setVarieties] = useState<Variety[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [printPurchase, setPrintPurchase] = useState<Purchase | null>(null);

  // Form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [farmerId, setFarmerId] = useState('');
  const [riceVarietyId, setRiceVarietyId] = useState('');
  const [grossWeight, setGrossWeight] = useState('');
  const [tareWeight, setTareWeight] = useState('');
  const [moistureContent, setMoistureContent] = useState('14');
  const [impurityLevel, setImpurityLevel] = useState('0');
  const [unitPrice, setUnitPrice] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [pRes, fRes, vRes] = await Promise.all([
        api.get('/purchases'),
        api.get('/farmers'),
        api.get('/rice-varieties')
      ]);
      setPurchases(pRes.data);
      setFarmers(fRes.data);
      setVarieties(vRes.data);
    } catch (err) {
      console.error('Failed to fetch data', err);
    } finally {
      setIsLoading(false);
    }
  };

  const calculation = useMemo(() => {
    const gross = parseFloat(grossWeight) || 0;
    const tare = parseFloat(tareWeight) || 0;
    const mContent = parseFloat(moistureContent) || 0;
    const iLevel = parseFloat(impurityLevel) || 0;
    const price = parseFloat(unitPrice) || 0;

    const net = gross - tare;
    const mDeduction = mContent > 14 ? ((mContent - 14) / 100) * net : 0;
    const iDeduction = (iLevel / 100) * net;
    const finalW = net - mDeduction - iDeduction;
    const total = finalW * price;

    return { net, mDeduction, iDeduction, finalW, total };
  }, [grossWeight, tareWeight, moistureContent, impurityLevel, unitPrice]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    const data = {
      farmerId,
      riceVarietyId,
      grossWeight: parseFloat(grossWeight),
      tareWeight: parseFloat(tareWeight) || 0,
      moistureContent: parseFloat(moistureContent),
      impurityLevel: parseFloat(impurityLevel),
      unitPrice: parseFloat(unitPrice),
    };

    try {
      let response;
      if (editingId) {
        response = await api.patch(`/purchases/${editingId}`, data);
      } else {
        response = await api.post('/purchases', data);
      }
      setIsModalOpen(false);
      
      // Auto-trigger print for new records if desired, or just refresh
      fetchData();
      resetForm();
    } catch (err) {
      console.error('Failed to save purchase', err);
    } finally {
      setIsSaving(false);
    }
  };

  const handlePrint = (p: Purchase) => {
    setPrintPurchase(p);
    setTimeout(() => {
      window.print();
    }, 1000);
  };

  const handleDelete = async () => {
    if (!deletingId) return;
    setIsSaving(true);
    try {
      await api.delete(`/purchases/${deletingId}`);
      setIsDeleteModalOpen(false);
      setDeletingId(null);
      fetchData();
    } catch (err) {
      console.error('Failed to delete purchase', err);
    } finally {
      setIsSaving(false);
    }
  };

  const openEditModal = (purchase: Purchase) => {
    setEditingId(purchase.id);
    setFarmerId(purchase.farmer.id);
    setRiceVarietyId(purchase.riceVariety.id);
    setGrossWeight(purchase.grossWeight.toString());
    setTareWeight(purchase.tareWeight.toString());
    setMoistureContent(purchase.moistureContent.toString());
    setImpurityLevel(purchase.impurityLevel.toString());
    setUnitPrice(purchase.unitPrice.toString());
    setIsModalOpen(true);
  };

  const resetForm = () => {
    setEditingId(null);
    setFarmerId(''); setRiceVarietyId(''); setGrossWeight('');
    setTareWeight(''); setMoistureContent('14'); setImpurityLevel('0');
    setUnitPrice('');
  };

  const filteredPurchases = purchases.filter(p => 
    p.farmer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.riceVariety.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="space-y-8 font-sans">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{t('purchases.title')}</h2>
            <p className="text-slate-500">{t('purchases.subtitle')}</p>
          </div>
          <button 
            onClick={() => { resetForm(); setIsModalOpen(true); }}
            className="btn-primary"
          >
            <Plus size={20} />
            {t('purchases.new')}
          </button>
        </div>

        <div className="card-premium p-4">
          <div className="relative mb-6">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder={t('common.search')}
              className="input-field pl-14"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800">
                  <th className="text-left py-4 px-4 text-sm font-semibold text-slate-500 uppercase">{t('common.date')}</th>
                  <th className="text-left py-4 px-4 text-sm font-semibold text-slate-500 uppercase">{t('purchases.farmer')}</th>
                  <th className="text-left py-4 px-4 text-sm font-semibold text-slate-500 uppercase">{t('purchases.variety')}</th>
                  <th className="text-left py-4 px-4 text-sm font-semibold text-slate-500 uppercase">{t('common.weight')}</th>
                  <th className="text-left py-4 px-4 text-sm font-semibold text-slate-500 uppercase">{t('common.total')}</th>
                  <th className="text-right py-4 px-4 text-sm font-semibold text-slate-500 uppercase">{t('common.actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                {isLoading ? (
                  <tr><td colSpan={6} className="py-20 text-center"><Loader2 className="animate-spin inline-block text-primary" size={32} /></td></tr>
                ) : filteredPurchases.length === 0 ? (
                  <tr><td colSpan={6} className="py-20 text-center text-slate-400">{t('common.noData')}</td></tr>
                ) : (
                  filteredPurchases.map((p) => (
                    <motion.tr layout key={p.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors group">
                      <td className="py-4 px-4 text-sm text-slate-500">
                        {new Date(p.purchaseDate).toLocaleDateString(language === 'km' ? 'km-KH' : 'en-US')}
                      </td>
                      <td className="py-4 px-4">
                        <p className="font-bold text-slate-900 dark:text-white">{p.farmer.name}</p>
                        <p className="text-xs text-slate-500 tracking-tight">Agent: {p.agent.fullName}</p>
                      </td>
                      <td className="py-4 px-4">
                        <span className="px-3 py-1 bg-amber-50 dark:bg-amber-900/20 text-amber-600 rounded-full text-xs font-bold ring-1 ring-amber-100 dark:ring-amber-900/40">
                          {p.riceVariety.name}
                        </span>
                      </td>
                      <td className="py-4 px-4 font-mono text-slate-700 dark:text-slate-300">
                        {Number(p.finalWeight).toFixed(2)} {t('common.kg')}
                      </td>
                      <td className="py-4 px-4 font-bold text-primary">
                        {Number(p.totalAmount).toLocaleString()} {t('common.riel')}
                      </td>
                      <td className="py-4 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button onClick={() => handlePrint(p)} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-lg transition-colors" title="Print Receipt">
                            <Printer size={18} />
                          </button>
                          <button onClick={() => openEditModal(p)} className="p-2 text-slate-400 hover:text-primary hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">
                            <Pencil size={18} />
                          </button>
                          <button onClick={() => { setDeletingId(p.id); setIsDeleteModalOpen(true); }} className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-lg transition-colors">
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Record/Edit Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsModalOpen(false)} className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100]" />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="fixed left-4 right-4 md:left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-4xl bg-white dark:bg-slate-900 rounded-[40px] p-8 z-[110] shadow-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3 text-primary">
                  <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center"><ShoppingBag size={24} /></div>
                  <div>
                    <h3 className="text-xl font-bold dark:text-white">{editingId ? t('common.actions') : t('purchases.record')}</h3>
                    <p className="text-sm text-slate-500">{editingId ? 'Modify existing transaction' : t('purchases.recordSubtitle')}</p>
                  </div>
                </div>
                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors"><X size={20} /></button>
              </div>

              <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-bold ml-1 flex items-center gap-2"><User size={14} /> {t('purchases.farmer')}</label>
                      <select className="input-field" value={farmerId} onChange={(e) => setFarmerId(e.target.value)} required>
                        <option value="">{t('common.search')}</option>
                        {farmers.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold ml-1 flex items-center gap-2"><Wheat size={14} /> {t('purchases.variety')}</label>
                      <select className="input-field" value={riceVarietyId} onChange={(e) => {
                        setRiceVarietyId(e.target.value);
                        const v = varieties.find(v => v.id === e.target.value);
                        if (v) setUnitPrice(v.basePrice.toString());
                      }} required>
                        <option value="">{t('common.search')}</option>
                        {varieties.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-bold ml-1 flex items-center gap-2"><Scale size={14} /> {t('purchases.gross')}</label>
                      <input type="number" className="input-field" value={grossWeight} onChange={(e) => setGrossWeight(e.target.value)} required />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold ml-1">{t('purchases.tare')}</label>
                      <input type="number" className="input-field" value={tareWeight} onChange={(e) => setTareWeight(e.target.value)} />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-bold ml-1">{t('purchases.moisture')}</label>
                      <input type="number" step="0.1" className="input-field" value={moistureContent} onChange={(e) => setMoistureContent(e.target.value)} required />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold ml-1">{t('purchases.impurity')}</label>
                      <input type="number" step="0.1" className="input-field" value={impurityLevel} onChange={(e) => setImpurityLevel(e.target.value)} required />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-bold ml-1 flex items-center gap-2"><Calculator size={14} /> {t('purchases.unitPrice')}</label>
                    <input type="number" step="1" className="input-field" value={unitPrice} onChange={(e) => setUnitPrice(e.target.value)} required />
                  </div>
                </div>

                <div className="bg-slate-50 dark:bg-slate-800/50 rounded-3xl p-6 border border-slate-100 dark:border-slate-800 space-y-6">
                  <h4 className="font-bold flex items-center gap-2"><Calculator size={18} className="text-primary" /> {t('purchases.summary')}</h4>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm font-medium">
                      <span className="text-slate-500">{t('purchases.gross')}</span>
                      <span className="font-bold">{parseFloat(grossWeight) || 0} {t('common.kg')}</span>
                    </div>
                    <div className="flex justify-between text-sm font-medium">
                      <span className="text-slate-500">{t('purchases.netWeight')}</span>
                      <span className="font-bold">{calculation.net} {t('common.kg')}</span>
                    </div>
                    <div className="flex justify-between text-sm font-bold text-rose-500 italic">
                      <span>{t('purchases.qualityDeduction')}</span>
                      <span>-{ (calculation.mDeduction + calculation.iDeduction).toFixed(2) } {t('common.kg')}</span>
                    </div>
                    <div className="pt-3 border-t border-slate-200 dark:border-slate-700 flex justify-between">
                      <span className="font-bold">{t('purchases.finalNetWeight')}</span>
                      <span className="font-bold text-xl text-primary">{calculation.finalW.toFixed(2)} {t('common.kg')}</span>
                    </div>
                  </div>

                  <div className="pt-6 border-t-2 border-dashed border-slate-200 dark:border-slate-800">
                    <p className="text-xs text-slate-500 uppercase tracking-widest font-black mb-1">{t('purchases.totalPayout')}</p>
                    <p className="text-4xl font-black text-slate-900 dark:text-white">{calculation.total.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })} {t('common.riel')}</p>
                  </div>

                  <button type="submit" disabled={isSaving} className="btn-primary w-full py-4 text-lg">
                    {isSaving ? <Loader2 className="animate-spin" size={24} /> : editingId ? t('common.save') : t('purchases.confirm')}
                  </button>
                </div>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <div className="print-only">
        <InvoiceTemplate purchase={printPurchase} />
      </div>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {isDeleteModalOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsDeleteModalOpen(false)} className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[150]" />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }} 
              animate={{ opacity: 1, scale: 1, y: 0 }} 
              exit={{ opacity: 0, scale: 0.95, y: 20 }} 
              className="fixed left-4 right-4 md:left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-sm bg-white dark:bg-slate-900 rounded-[32px] p-8 z-[160] shadow-2xl text-center"
            >
              <div className="w-16 h-16 bg-rose-50 dark:bg-rose-900/20 text-rose-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <AlertCircle size={32} />
              </div>
              <h3 className="text-xl font-bold dark:text-white mb-2">Delete Transaction?</h3>
              <p className="text-slate-500 text-sm mb-8">This action cannot be undone. This will permanently remove the purchase record.</p>
              
              <div className="grid grid-cols-2 gap-4">
                <button 
                  onClick={() => setIsDeleteModalOpen(false)}
                  className="px-6 py-3 rounded-xl font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200"
                >
                  {t('common.cancel')}
                </button>
                <button 
                  onClick={handleDelete}
                  disabled={isSaving}
                  className="px-6 py-3 rounded-xl font-bold bg-rose-500 text-white hover:bg-rose-600 shadow-lg shadow-rose-200 dark:shadow-rose-900/20 disabled:opacity-50"
                >
                  {isSaving ? <Loader2 className="animate-spin mx-auto" size={20} /> : 'Delete'}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </DashboardLayout>
  );
}
