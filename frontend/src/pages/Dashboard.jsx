import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { 
  TrendingUp, Users, ShoppingCart, CreditCard, 
  ArrowUpRight, ArrowDownRight, Activity
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer
} from 'recharts';

const StatCard = ({ title, value, icon: Icon, trend, color }) => (
  <div className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-white dark:border-slate-800 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-all duration-300">
    <div className="flex justify-between items-start mb-6">
      <div className={`p-3.5 rounded-2xl ${color} shadow-sm`}>
        <Icon size={26} />
      </div>
      {trend && (
        <span className={`flex items-center px-2 py-1 rounded-lg text-xs font-black ${trend > 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
          {trend > 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
          {Math.abs(trend)}%
        </span>
      )}
    </div>
    <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1">{title}</p>
    <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">{value}</h3>
  </div>
);

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalDebt: 0,
    totalSales: 0,
    activeShops: 0,
    orderCount: 0,
    chartData: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await api.get('/dashboard/stats');
      setStats(response.data);
    } catch (error) {
      console.error('Stats error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="p-10 text-slate-400 font-bold animate-pulse">Ma'lumotlar yuklanmoqda...</div>;

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white tracking-tight">Xayrli kun!</h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium mt-1">Sizning biznesingiz bugun qanday ko'rinishda?</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Umumiy Qarz" 
          value={`${stats.totalDebt.toLocaleString()} so'm`}
          icon={CreditCard}
          color="bg-red-50 dark:bg-red-900/10 text-red-500"
        />
        <StatCard 
          title="Umumiy Savdo" 
          value={`${stats.totalSales.toLocaleString()} so'm`}
          icon={TrendingUp}
          color="bg-emerald-50 dark:bg-emerald-900/10 text-emerald-500"
        />
        <StatCard 
          title="Do'konlar" 
          value={stats.activeShops}
          icon={Users}
          color="bg-blue-50 dark:bg-blue-900/10 text-blue-500"
        />
        <StatCard 
          title="Buyurtmalar" 
          value={stats.orderCount}
          icon={ShoppingCart}
          color="bg-amber-50 dark:bg-amber-900/10 text-amber-500"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-white dark:border-slate-800 shadow-[0_20px_50px_rgba(0,0,0,0.02)]">
          <div className="flex items-center justify-between mb-10">
            <h3 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-primary-50 dark:bg-primary-900/10 flex items-center justify-center text-primary-600">
                <Activity size={22} />
              </div>
              Savdo dinamikasi
            </h3>
            <div className="flex gap-2">
              <span className="px-3 py-1 bg-slate-50 dark:bg-slate-800 rounded-full text-[10px] font-black text-slate-400 uppercase tracking-tighter">Haqiqiy vaqt</span>
            </div>
          </div>
          
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.chartData}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={localStorage.getItem('theme') === 'dark' ? '#1e293b' : '#f1f5f9'} />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: '#94a3b8', fontSize: 11, fontWeight: 600}} 
                  dy={15} 
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: '#94a3b8', fontSize: 11, fontWeight: 600}} 
                  tickFormatter={(value) => value >= 1000 ? `${(value/1000).toFixed(0)}k` : value}
                />
                <Tooltip 
                  contentStyle={{
                    borderRadius: '24px', 
                    border: 'none', 
                    boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.15)',
                    backgroundColor: localStorage.getItem('theme') === 'dark' ? '#1e293b' : '#ffffff',
                    padding: '16px'
                  }}
                  itemStyle={{fontWeight: 900, fontSize: '14px'}}
                />
                <Area 
                  type="monotone" 
                  dataKey="sales" 
                  stroke="#0ea5e9" 
                  strokeWidth={4}
                  fillOpacity={1} 
                  fill="url(#colorSales)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-white dark:border-slate-800 shadow-[0_20px_50px_rgba(0,0,0,0.02)]">
          <h3 className="text-xl font-black text-slate-900 dark:text-white mb-8 tracking-tight">Kompaniya haqida</h3>
          <div className="space-y-6">
             <div className="p-6 rounded-3xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700">
                <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Holat</p>
                <div className="flex items-center gap-3">
                   <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
                   <span className="font-bold text-slate-700 dark:text-slate-200">Tizim faol</span>
                </div>
             </div>
             <div className="p-6 rounded-3xl bg-primary-600 text-white shadow-xl shadow-primary-600/30">
                <p className="text-xs font-black text-white/60 uppercase tracking-widest mb-2">Premium Reja</p>
                <h4 className="text-lg font-black">FoodPos Pro v1.0</h4>
                <button className="mt-4 w-full py-3 bg-white/20 hover:bg-white/30 rounded-xl font-bold transition-all">Yangilash</button>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
