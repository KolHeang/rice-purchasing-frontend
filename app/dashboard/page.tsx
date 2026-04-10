'use client';

import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { useLanguage } from '@/context/LanguageContext';
import api from '@/lib/api';
import { motion } from 'framer-motion';
import { 
  Wheat, 
  TrendingUp, 
  CreditCard,
  ArrowUpRight,
  ArrowDownRight,
  Loader2,
  Tag,
  ChevronRight
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts';
import Link from 'next/link';

interface Stats {
  totalWeightBought: number;
  totalSpent: number;
  transactionCount: number;
  varietyCount: number;
}

interface ChartData {
  date?: string;
  name?: string;
  totalWeight: number;
}

interface Variety {
  id: string;
  name: string;
  basePrice: number;
}

const COLORS = ['#10b981', '#f59e0b', '#3b82f6', '#8b5cf6', '#ec4899'];

export default function DashboardPage() {
  const { t, language } = useLanguage();
  const [stats, setStats] = useState<Stats | null>(null);
  const [dailyData, setDailyData] = useState<ChartData[]>([]);
  const [varietyData, setVarietyData] = useState<ChartData[]>([]);
  const [varieties, setVarieties] = useState<Variety[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [reportsRes, dailyRes, varietyRes, varietiesListRes] = await Promise.all([
          api.get('/purchases/reports'),
          api.get('/purchases/stats/daily'),
          api.get('/purchases/stats/by-variety'),
          api.get('/rice-varieties')
        ]);
        setStats(reportsRes.data);
        setVarieties(varietiesListRes.data);
        
        setDailyData(dailyRes.data.map((item: any) => ({
          date: new Date(item.date).toLocaleDateString(language === 'km' ? 'km-KH' : 'en-US', { month: 'short', day: 'numeric' }),
          totalWeight: parseFloat(item.totalWeight)
        })));

        setVarietyData(varietyRes.data.map((item: any) => ({
          name: item.name,
          totalWeight: parseFloat(item.totalWeight)
        })));
      } catch (err) {
        console.error('Failed to fetch stats', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDashboardData();
  }, [language]);

  const statCards = [
    {
      label: t('dashboard.totalWeight'),
      value: stats ? `${Number(stats.totalWeightBought).toLocaleString()} ${t('common.kg')}` : `0 ${t('common.kg')}`,
      icon: Wheat,
      color: 'bg-emerald-500',
      change: '+12.5%',
      isUp: true
    },
    {
      label: t('dashboard.totalInvestment'),
      value: stats ? `${Number(stats.totalSpent).toLocaleString()} ${t('common.riel')}` : `0 ${t('common.riel')}`,
      icon: CreditCard,
      color: 'bg-blue-500',
      change: '+8.2%',
      isUp: true
    },
    {
      label: t('dashboard.totalPurchases'),
      value: stats ? stats.transactionCount.toString() : '0',
      icon: TrendingUp,
      color: 'bg-amber-500',
      change: '-2.4%',
      isUp: false
    },
    {
      label: t('common.varieties'),
      value: stats ? stats.varietyCount.toString() : '0',
      icon: Tag,
      color: 'bg-indigo-500',
      change: 'Active',
      isUp: true
    },
  ];

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="h-[60vh] flex flex-col items-center justify-center gap-4 text-slate-400">
          <Loader2 className="animate-spin" size={48} />
          <p className="font-medium">{t('common.loading')}</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="flex justify-between items-end">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{t('dashboard.overview')}</h2>
            <p className="text-slate-500">{t('dashboard.subtitle')}</p>
          </div>
          <div className="hidden md:block bg-white dark:bg-slate-900 px-4 py-2 rounded-2xl border border-slate-100 dark:border-slate-800 text-sm font-bold text-slate-500">
            {t('dashboard.period')}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {statCards.map((card, i) => (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="card-premium relative overflow-hidden group"
            >
              <div className="flex justify-between items-start mb-4">
                <div className={`w-12 h-12 rounded-2xl ${card.color} text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform`}>
                  <card.icon size={24} />
                </div>
                <div className={`flex items-center gap-1 text-sm font-bold ${card.isUp ? 'text-emerald-500' : 'text-slate-400'}`}>
                  {card.change}
                  {card.change !== 'Active' && (card.isUp ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />)}
                </div>
              </div>
              <p className="text-slate-500 font-medium mb-1">{card.label}</p>
              <p className="text-3xl font-bold text-slate-900 dark:text-white">{card.value}</p>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card-premium flex flex-col">
            <div className="mb-6 text-emerald-600 dark:text-emerald-400">
              <h3 className="text-lg font-bold">{t('dashboard.volumeChart')}</h3>
              <p className="text-xs opacity-70">{t('dashboard.volumeSubtitle')}</p>
            </div>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dailyData}>
                  <defs>
                    <linearGradient id="colorWeight" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                  <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                  <Area type="monotone" dataKey="totalWeight" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorWeight)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card-premium flex flex-col">
            <div className="mb-6 text-amber-600 dark:text-amber-400">
              <h3 className="text-lg font-bold">{t('dashboard.varietyChart')}</h3>
              <p className="text-xs opacity-70">{t('dashboard.varietySubtitle')}</p>
            </div>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={varietyData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                  <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                  <Bar dataKey="totalWeight" radius={[10, 10, 0, 0]}>
                    {varietyData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Variety Price Quick View */}
        <div className="card-premium">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-600 flex items-center justify-center"><Tag size={20} /></div>
              <div>
                <h3 className="text-xl font-bold dark:text-white">{t('varieties.title')}</h3>
                <p className="text-sm text-slate-500">{t('varieties.subtitle')}</p>
              </div>
            </div>
            <Link href="/varieties" className="text-primary font-bold text-sm flex items-center gap-1 hover:underline">
              {t('common.actions')} <ChevronRight size={16} />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {varieties.map((v, i) => (
              <motion.div 
                key={v.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 flex items-center justify-between hover:border-primary/50 transition-all group"
              >
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">{v.name}</p>
                  <p className="text-xs text-slate-500">{t('varieties.pricePerKg')}</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-black text-indigo-600">{Number(v.basePrice).toLocaleString()} ៛</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
