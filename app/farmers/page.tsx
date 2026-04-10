'use client';

import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { useLanguage } from '@/context/LanguageContext';
import api from '@/lib/api';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  Search, 
  MapPin, 
  Phone, 
  User, 
  Calendar, 
  ArrowRight,
  Loader2,
  X,
  Pencil,
  Trash2,
  AlertCircle
} from 'lucide-react';

interface Farmer {
  id: string;
  name: string;
  phoneNumber: string;
  address: string;
  createdAt: string;
  _count?: {
    purchases: number;
  };
}

export default function FarmersPage() {
  const { t } = useLanguage();
  const [farmers, setFarmers] = useState<Farmer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [address, setAddress] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    fetchFarmers();
  }, []);

  const fetchFarmers = async () => {
    try {
      const response = await api.get('/farmers');
      setFarmers(response.data);
    } catch (err) {
      console.error('Failed to fetch farmers', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    const data = { name, phoneNumber, address };
    try {
      if (editingId) {
        await api.patch(`/farmers/${editingId}`, data);
      } else {
        await api.post('/farmers', data);
      }
      setIsModalOpen(false);
      resetForm();
      fetchFarmers();
    } catch (err) {
      console.error('Failed to save farmer', err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;
    setIsSaving(true);
    try {
      await api.delete(`/farmers/${deletingId}`);
      setIsDeleteModalOpen(false);
      setDeletingId(null);
      fetchFarmers();
    } catch (err) {
      console.error('Failed to delete farmer', err);
    } finally {
      setIsSaving(false);
    }
  };

  const openEditModal = (farmer: Farmer) => {
    setEditingId(farmer.id);
    setName(farmer.name);
    setPhoneNumber(farmer.phoneNumber);
    setAddress(farmer.address);
    setIsModalOpen(true);
  };

  const resetForm = () => {
    setEditingId(null);
    setName(''); setPhoneNumber(''); setAddress('');
  };

  const filteredFarmers = farmers.filter(f => 
    f.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    f.phoneNumber.includes(searchTerm)
  );

  return (
    <DashboardLayout>
      <div className="space-y-8 font-sans">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{t('farmers.title')}</h2>
            <p className="text-slate-500">{t('farmers.subtitle')}</p>
          </div>
          <button 
            onClick={() => { resetForm(); setIsModalOpen(true); }}
            className="btn-primary"
          >
            <Plus size={20} />
            {t('farmers.new')}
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
                  <th className="text-left py-4 px-4 text-sm font-semibold text-slate-500 uppercase tracking-wider">{t('farmers.name')}</th>
                  <th className="text-left py-4 px-4 text-sm font-semibold text-slate-500 uppercase tracking-wider">{t('farmers.phone')}</th>
                  <th className="text-left py-4 px-4 text-sm font-semibold text-slate-500 uppercase tracking-wider">{t('farmers.address')}</th>
                  <th className="text-left py-4 px-4 text-sm font-semibold text-slate-500 uppercase tracking-wider">{t('farmers.joinedDate')}</th>
                  <th className="text-right py-4 px-4 text-sm font-semibold text-slate-500 uppercase tracking-wider">{t('common.actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                {isLoading ? (
                  <tr><td colSpan={5} className="py-20 text-center"><Loader2 className="animate-spin inline-block text-primary" size={32} /></td></tr>
                ) : filteredFarmers.length === 0 ? (
                  <tr><td colSpan={5} className="py-20 text-center text-slate-400">{t('common.noData')}</td></tr>
                ) : (
                  filteredFarmers.map((farmer) => (
                    <motion.tr layout key={farmer.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors group">
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                            {farmer.name.charAt(0)}
                          </div>
                          <span className="font-bold text-slate-900 dark:text-white">{farmer.name}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4 font-medium text-slate-600 dark:text-slate-400">{farmer.phoneNumber}</td>
                      <td className="py-4 px-4 text-slate-500">{farmer.address}</td>
                      <td className="py-4 px-4 text-slate-500">{new Date(farmer.createdAt).toLocaleDateString()}</td>
                      <td className="py-4 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button onClick={() => openEditModal(farmer)} className="p-2 text-slate-400 hover:text-primary hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">
                            <Pencil size={18} />
                          </button>
                          <button onClick={() => { setDeletingId(farmer.id); setIsDeleteModalOpen(true); }} className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-lg transition-colors">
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

      <AnimatePresence>
        {isModalOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => { setIsModalOpen(false); resetForm(); }} className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100]" />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="fixed left-4 right-4 md:left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-white dark:bg-slate-900 rounded-[32px] p-8 z-[110] shadow-2xl">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-xl font-bold dark:text-white">{editingId ? t('common.actions') : t('farmers.new')}</h3>
                <button onClick={() => { setIsModalOpen(false); resetForm(); }} className="p-2 hover:bg-slate-100 rounded-full transition-colors"><X size={20} /></button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold ml-1 flex items-center gap-2"><User size={14} /> {t('farmers.name')}</label>
                  <input type="text" className="input-field" value={name} onChange={(e) => setName(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold ml-1 flex items-center gap-2"><Phone size={14} /> {t('farmers.phone')}</label>
                  <input type="text" className="input-field" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold ml-1 flex items-center gap-2"><MapPin size={14} /> {t('farmers.address')}</label>
                  <input type="text" className="input-field" value={address} onChange={(e) => setAddress(e.target.value)} required />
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
              <h3 className="text-xl font-bold dark:text-white mb-2">Delete Farmer?</h3>
              <p className="text-slate-500 text-sm mb-8">This will permanently remove the farmer record and all associated history.</p>
              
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
