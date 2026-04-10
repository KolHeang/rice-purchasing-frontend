'use client';

import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { useLanguage } from '@/context/LanguageContext';
import api from '@/lib/api';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  Search, 
  Tag, 
  Wheat, 
  Loader2,
  X,
  CreditCard,
  Pencil,
  Trash2,
  AlertCircle
} from 'lucide-react';

interface Variety {
  id: string;
  name: string;
  basePrice: number;
}

export default function VarietiesPage() {
  const { t } = useLanguage();
  const [varieties, setVarieties] = useState<Variety[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  
  // Form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [basePrice, setBasePrice] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    fetchVarieties();
  }, []);

  const fetchVarieties = async () => {
    try {
      const response = await api.get('/rice-varieties');
      setVarieties(response.data);
    } catch (err) {
      console.error('Failed to fetch varieties', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    const data = { name, basePrice: parseFloat(basePrice) };
    try {
      if (editingId) {
        await api.patch(`/rice-varieties/${editingId}`, data);
      } else {
        await api.post('/rice-varieties', data);
      }
      setIsModalOpen(false);
      resetForm();
      fetchVarieties();
    } catch (err) {
      console.error('Failed to save variety', err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;
    setIsSaving(true);
    try {
      await api.delete(`/rice-varieties/${deletingId}`);
      setIsDeleteModalOpen(false);
      setDeletingId(null);
      fetchVarieties();
    } catch (err) {
      console.error('Failed to delete variety', err);
    } finally {
      setIsSaving(false);
    }
  };

  const openEditModal = (variety: Variety) => {
    setEditingId(variety.id);
    setName(variety.name);
    setBasePrice(variety.basePrice.toString());
    setIsModalOpen(true);
  };

  const resetForm = () => {
    setEditingId(null);
    setName(''); setBasePrice('');
  };

  return (
    <DashboardLayout>
      <div className="space-y-8 font-sans">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{t('varieties.title')}</h2>
            <p className="text-slate-500">{t('varieties.subtitle')}</p>
          </div>
          <button onClick={() => { resetForm(); setIsModalOpen(true); }} className="btn-primary">
            <Plus size={20} />
            {t('varieties.new')}
          </button>
        </div>

        {isLoading ? (
          <div className="h-60 flex items-center justify-center text-primary"><Loader2 className="animate-spin" size={32} /></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {varieties.map((variety) => (
              <motion.div
                key={variety.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="card-premium p-6 group relative overflow-hidden"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-600 flex items-center justify-center group-hover:bg-amber-500 group-hover:text-white transition-all">
                    <Wheat size={24} />
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <button onClick={() => openEditModal(variety)} className="p-2 text-slate-400 hover:text-primary hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-all">
                      <Pencil size={18} />
                    </button>
                    <button onClick={() => { setDeletingId(variety.id); setIsDeleteModalOpen(true); }} className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-xl transition-all">
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
                
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-1">{variety.name}</h3>
                <p className="text-sm text-slate-400 mb-6">{t('varieties.pricePerKg')}</p>
                
                <div className="flex items-center justify-between pt-4 border-t border-slate-50 dark:border-slate-800">
                  <div className="flex items-center gap-2 text-primary font-bold">
                    <Tag size={14} />
                    <span>{Number(variety.basePrice).toLocaleString()} {t('common.rielPerKg')}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => { setIsModalOpen(false); resetForm(); }} className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100]" />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="fixed left-4 right-4 md:left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-white dark:bg-slate-900 rounded-[32px] p-8 z-[110] shadow-2xl">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-xl font-bold dark:text-white">{editingId ? t('common.actions') : t('varieties.new')}</h3>
                <button onClick={() => { setIsModalOpen(false); resetForm(); }} className="p-2 hover:bg-slate-100 rounded-full transition-colors"><X size={20} /></button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold ml-1 flex items-center gap-2"><Wheat size={14} /> {t('common.variety')}</label>
                  <input type="text" className="input-field" value={name} onChange={(e) => setName(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold ml-1 flex items-center gap-2"><CreditCard size={14} /> {t('varieties.basePrice')} ({t('common.riel')})</label>
                  <input type="number" className="input-field" value={basePrice} onChange={(e) => setBasePrice(e.target.value)} required />
                </div>
                <button type="submit" disabled={isSaving} className="btn-primary w-full py-4 text-lg">
                  {isSaving ? <Loader2 className="animate-spin" size={24} /> : t('common.save')}
                </button>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>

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
              <h3 className="text-xl font-bold dark:text-white mb-2">Delete Variety?</h3>
              <p className="text-slate-500 text-sm mb-8">This action may fail if there are existing purchase records for this variety.</p>
              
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
