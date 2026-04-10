'use client';

import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  Search, 
  User, 
  Shield, 
  ShieldCheck,
  Loader2,
  X,
  Pencil,
  Trash2,
  AlertCircle,
  Key,
  UserPlus
} from 'lucide-react';
import { useRouter } from 'next/navigation';

interface SystemUser {
  id: string;
  username: string;
  fullName: string;
  role: 'admin' | 'agent';
  createdAt: string;
}

export default function UsersPage() {
  const { t } = useLanguage();
  const { user: currentUser } = useAuth();
  const router = useRouter();
  const [users, setUsers] = useState<SystemUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'admin' | 'agent'>('agent');
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    // Security redirect if not admin
    if (currentUser && currentUser.role !== 'admin') {
      router.push('/dashboard');
      return;
    }
    fetchUsers();
  }, [currentUser, router]);

  const fetchUsers = async () => {
    try {
      const response = await api.get('/users');
      setUsers(response.data);
    } catch (err) {
      console.error('Failed to fetch users', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    const data = { username, fullName, role, ...(password ? { password } : {}) };
    try {
      if (editingId) {
        await api.patch(`/users/${editingId}`, data);
      } else {
        await api.post('/users', data);
      }
      setIsModalOpen(false);
      resetForm();
      fetchUsers();
    } catch (err) {
      console.error('Failed to save user', err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;
    setIsSaving(true);
    try {
      await api.delete(`/users/${deletingId}`);
      setIsDeleteModalOpen(false);
      setDeletingId(null);
      fetchUsers();
    } catch (err) {
      console.error('Failed to delete user', err);
    } finally {
      setIsSaving(false);
    }
  };

  const openEditModal = (user: SystemUser) => {
    setEditingId(user.id);
    setUsername(user.username);
    setFullName(user.fullName);
    setRole(user.role);
    setPassword(''); // Don't show password
    setIsModalOpen(true);
  };

  const resetForm = () => {
    setEditingId(null);
    setUsername(''); setFullName(''); setRole('agent'); setPassword('');
  };

  const filteredUsers = users.filter(u => 
    u.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="space-y-8 font-sans">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{t('users.title')}</h2>
            <p className="text-slate-500">{t('users.subtitle')}</p>
          </div>
          <button 
            onClick={() => { resetForm(); setIsModalOpen(true); }}
            className="btn-primary"
          >
            <UserPlus size={20} />
            {t('users.new')}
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
                  <th className="text-left py-4 px-4 text-sm font-semibold text-slate-500 uppercase">{t('users.fullName')}</th>
                  <th className="text-left py-4 px-4 text-sm font-semibold text-slate-500 uppercase">{t('users.username')}</th>
                  <th className="text-left py-4 px-4 text-sm font-semibold text-slate-500 uppercase">{t('users.role')}</th>
                  <th className="text-left py-4 px-4 text-sm font-semibold text-slate-500 uppercase">{t('common.date')}</th>
                  <th className="text-right py-4 px-4 text-sm font-semibold text-slate-500 uppercase">{t('common.actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                {isLoading ? (
                  <tr><td colSpan={5} className="py-20 text-center"><Loader2 className="animate-spin inline-block text-primary" size={32} /></td></tr>
                ) : filteredUsers.length === 0 ? (
                  <tr><td colSpan={5} className="py-20 text-center text-slate-400">{t('common.noData')}</td></tr>
                ) : (
                  filteredUsers.map((u) => (
                    <motion.tr layout key={u.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors group">
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                            u.role === 'admin' ? 'bg-indigo-50 text-indigo-600' : 'bg-emerald-50 text-emerald-600'
                          }`}>
                            {u.fullName.charAt(0)}
                          </div>
                          <span className="font-bold text-slate-900 dark:text-white">{u.fullName}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4 font-medium text-slate-600 dark:text-slate-400">{u.username}</td>
                      <td className="py-4 px-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ring-1 ${
                          u.role === 'admin' 
                            ? 'bg-indigo-50 text-indigo-600 ring-indigo-100' 
                            : 'bg-emerald-50 text-emerald-600 ring-emerald-100'
                        }`}>
                          {u.role === 'admin' ? t('users.admin') : t('users.agent')}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-slate-500">{new Date(u.createdAt).toLocaleDateString()}</td>
                      <td className="py-4 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button onClick={() => openEditModal(u)} className="p-2 text-slate-400 hover:text-primary hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">
                            <Pencil size={18} />
                          </button>
                          <button 
                            onClick={() => { setDeletingId(u.id); setIsDeleteModalOpen(true); }}
                            className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-lg transition-colors"
                            disabled={currentUser?.id === u.id} // Cannot delete self
                          >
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
                <h3 className="text-xl font-bold dark:text-white">{editingId ? t('common.actions') : t('users.new')}</h3>
                <button onClick={() => { setIsModalOpen(false); resetForm(); }} className="p-2 hover:bg-slate-100 rounded-full transition-colors"><X size={20} /></button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold ml-1 flex items-center gap-2"><User size={14} /> {t('users.fullName')}</label>
                  <input type="text" className="input-field" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold ml-1 flex items-center gap-2"><User size={14} /> {t('users.username')}</label>
                  <input type="text" className="input-field" value={username} onChange={(e) => setUsername(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold ml-1 flex items-center gap-2"><Key size={14} /> {editingId ? t('users.password') + ' (Leave blank to keep current)' : t('users.password')}</label>
                  <input type="password" className="input-field" value={password} onChange={(e) => setPassword(e.target.value)} required={!editingId} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold ml-1 flex items-center gap-2"><Shield size={14} /> {t('users.role')}</label>
                  <select className="input-field" value={role} onChange={(e) => setRole(e.target.value as any)}>
                    <option value="agent">{t('users.agent')}</option>
                    <option value="admin">{t('users.admin')}</option>
                  </select>
                </div>
                <button type="submit" disabled={isSaving} className="btn-primary w-full py-4 text-lg">
                  {isSaving ? <Loader2 className="animate-spin" size={24} /> : t('common.save')}
                </button>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>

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
              <h3 className="text-xl font-bold dark:text-white mb-2">Delete User?</h3>
              <p className="text-slate-500 text-sm mb-8">This will permanently remove the system user. They will lose all access immediately.</p>
              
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
