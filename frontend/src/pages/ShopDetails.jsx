import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { 
  ArrowLeft, History, Package, CreditCard 
} from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const ShopDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchShopData();
  }, [id]);

  const fetchShopData = async () => {
    try {
      const response = await api.get(`/shops/${id}`);
      const paymentsRes = await api.get('/payments');
      const shopPayments = paymentsRes.data.filter(p => p.shopId?._id === id || p.shopId === id);
      setData({ ...response.data, payments: shopPayments });
    } catch (error) {
      toast.error('Ma\'lumotlarni yuklashda xatolik');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="flex justify-center p-12 text-slate-400">Yuklanmoqda...</div>;
  if (!data) return <div className="text-center p-12">Do'kon topilmadi</div>;

  const history = [
    ...data.orders.map(o => ({ ...o, historyType: 'order' })),
    ...data.payments.map(p => ({ ...p, historyType: 'payment' }))
  ].sort((a, b) => new Date(b.date) - new Date(a.date));

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-10">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-full transition-colors dark:text-white"><ArrowLeft size={20} /></button>
        <h1 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-white">{data.shop.name}</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm h-fit">
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-1">Umumiy qarz</p>
          <h3 className={`text-2xl md:text-3xl font-black ${data.shop.totalDebt > 0 ? 'text-red-600 dark:text-red-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
            {data.shop.totalDebt.toLocaleString()} so'm
          </h3>
          <div className="mt-4 pt-4 border-t border-slate-50 dark:border-slate-800 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-slate-500 dark:text-slate-400">Telefon:</span>
              <span className="font-bold text-slate-700 dark:text-slate-200">{data.shop.phone || '-'}</span>
            </div>
          </div>
        </div>

        <div className="md:col-span-2 bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-50 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50">
            <h2 className="text-base font-bold flex items-center gap-2 text-slate-700 dark:text-slate-200">
              <History size={18} />
              Amallar tarixi
            </h2>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left hidden md:table">
              <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-[10px] uppercase font-bold tracking-widest">
                <tr>
                  <th className="px-6 py-4">Sana</th>
                  <th className="px-6 py-4">Tur</th>
                  <th className="px-6 py-4 text-right">Summa</th>
                  <th className="px-6 py-4">Holat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                {history.map((item) => (
                  <tr key={item._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="px-6 py-4 text-sm text-slate-500 dark:text-slate-400">{format(new Date(item.date), 'dd.MM.yyyy')}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {item.historyType === 'order' ? <Package className="text-blue-500 dark:text-blue-400" size={16} /> : <CreditCard className="text-emerald-500 dark:text-emerald-400" size={16} />}
                        <span className="text-sm font-medium dark:text-slate-200">{item.historyType === 'order' ? 'Buyurtma' : 'To\'lov'}</span>
                      </div>
                    </td>
                    <td className={`px-6 py-4 text-right font-black ${item.historyType === 'payment' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-900 dark:text-white'}`}>
                      {item.historyType === 'payment' ? '-' : ''}{item.historyType === 'order' ? item.totalAmount.toLocaleString() : item.amount.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase">{item.status || 'Ok'}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="md:hidden divide-y divide-slate-50 dark:divide-slate-800">
              {history.map((item) => (
                <div key={item._id} className="p-4 flex justify-between items-center">
                  <div>
                    <div className="flex items-center gap-2">
                      {item.historyType === 'order' ? <Package size={14} className="text-blue-500 dark:text-blue-400" /> : <CreditCard size={14} className="text-emerald-500 dark:text-emerald-400" />}
                      <span className="text-sm font-bold text-slate-800 dark:text-white">{item.historyType === 'order' ? 'Buyurtma' : 'To\'lov'}</span>
                    </div>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold">{format(new Date(item.date), 'dd.MM.yyyy')}</span>
                  </div>
                  <div className="text-right">
                    <p className={`font-black ${item.historyType === 'payment' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-900 dark:text-white'}`}>
                      {item.historyType === 'payment' ? '-' : ''}{item.historyType === 'order' ? item.totalAmount.toLocaleString() : item.amount.toLocaleString()}
                    </p>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase">{item.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShopDetails;
