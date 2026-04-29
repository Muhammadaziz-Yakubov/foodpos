import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { CreditCard, Plus, Store, ArrowDownLeft, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';

const Payments = () => {
  const [payments, setPayments] = useState([]);
  const [shops, setShops] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [formData, setFormData] = useState({
    shopId: '',
    orderId: '',
    amount: '',
    note: '',
    date: format(new Date(), 'yyyy-MM-dd')
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [paymentsRes, shopsRes] = await Promise.all([
        api.get('/payments'),
        api.get('/shops')
      ]);
      setPayments(paymentsRes.data);
      setShops(shopsRes.data);
    } catch (error) {
      toast.error('Ma\'lumotlarni yuklashda xatolik');
    } finally {
      setLoading(false);
    }
  };

  const handleShopChange = async (shopId) => {
    setFormData({ ...formData, shopId, orderId: '' });
    if (shopId) {
      try {
        const response = await api.get(`/shops/${shopId}`);
        setOrders(response.data.orders.filter(o => o.status !== 'paid'));
      } catch (error) {
        toast.error('Buyurtmalarni yuklashda xatolik');
      }
    } else {
      setOrders([]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/payments', {
        ...formData,
        orderId: formData.orderId || null,
        amount: Number(formData.amount)
      });
      toast.success('To\'lov qabul qilindi');
      setIsModalOpen(false);
      setFormData({ shopId: '', orderId: '', amount: '', note: '', date: format(new Date(), 'yyyy-MM-dd') });
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Xatolik yuz berdi');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">To'lovlar</h1>
          <p className="text-slate-500 dark:text-slate-400">Kirim qilingan mablag'lar tarixi</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-3 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-emerald-600/20"
        >
          <Plus size={20} />
          <span>Yangi to'lov</span>
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4 font-semibold">Do'kon</th>
                <th className="px-6 py-4 font-semibold">Sana</th>
                <th className="px-6 py-4 font-semibold text-right">Summa</th>
                <th className="px-6 py-4 font-semibold">Izoh</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
              {payments.map((payment) => (
                <tr key={payment._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-emerald-50 dark:bg-emerald-900/10 rounded-lg text-emerald-600 dark:text-emerald-400">
                        <ArrowDownLeft size={18} />
                      </div>
                      <span className="font-medium text-slate-900 dark:text-white">{payment.shopId?.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-500 dark:text-slate-400">
                    {format(new Date(payment.date), 'dd.MM.yyyy')}
                  </td>
                  <td className="px-6 py-4 text-right font-bold text-emerald-600 dark:text-emerald-400">
                    {payment.amount.toLocaleString()} so'm
                  </td>
                  <td className="px-6 py-4 text-slate-500 dark:text-slate-400 italic max-w-xs truncate">
                    {payment.note || '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-end md:items-center justify-center">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsModalOpen(false)} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" />
            <motion.div 
              initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="relative bg-white dark:bg-slate-900 w-full max-w-lg md:rounded-3xl rounded-t-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
            >
              <div className="w-12 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full mx-auto mt-4 md:hidden" />
              <div className="p-8 overflow-y-auto">
                <div className="flex justify-between items-center mb-8">
                  <h2 className="text-2xl font-bold dark:text-white">Yangi to'lov</h2>
                  <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full text-slate-400"><X size={24} /></button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Do'kon</label>
                    <select
                      required
                      className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl outline-none dark:text-white text-lg"
                      value={formData.shopId}
                      onChange={(e) => handleShopChange(e.target.value)}
                    >
                      <option value="">Tanlang...</option>
                      {shops.map(shop => <option key={shop._id} value={shop._id}>{shop.name}</option>)}
                    </select>
                  </div>

                  {formData.shopId && orders.length > 0 && (
                    <div>
                      <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Buyurtma bilan bog'lash</label>
                      <select
                        className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl outline-none dark:text-white text-lg"
                        value={formData.orderId}
                        onChange={(e) => setFormData({ ...formData, orderId: e.target.value })}
                      >
                        <option value="">Umumiy qarzga</option>
                        {orders.map(order => (
                          <option key={order._id} value={order._id}>
                            #{order._id.slice(-6)} - {order.totalAmount.toLocaleString()}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">To'lov summasi</label>
                    <input
                      required
                      type="number"
                      className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl outline-none dark:text-white text-lg"
                      value={formData.amount}
                      onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    />
                  </div>

                  <div className="flex gap-4 pt-6">
                    <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-4.5 border border-slate-200 dark:border-slate-700 rounded-2xl font-bold dark:text-white">Bekor qilish</button>
                    <button type="submit" className="flex-1 py-4.5 bg-emerald-600 text-white rounded-2xl font-bold shadow-xl shadow-emerald-600/20">Saqlash</button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Payments;
