import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { ShoppingCart, Plus, Store, ArrowRight, Package, X, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [shops, setShops] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [formData, setFormData] = useState({
    shopId: '',
    items: [{ productId: '', quantity: 1, price: 0 }],
    note: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [ordersRes, shopsRes, productsRes] = await Promise.all([
        api.get('/orders'),
        api.get('/shops'),
        api.get('/products')
      ]);
      setOrders(ordersRes.data);
      setShops(shopsRes.data);
      setProducts(productsRes.data);
    } catch (error) {
      toast.error('Ma\'lumotlarni yuklashda xatolik');
    } finally {
      setLoading(false);
    }
  };

  const handleAddItem = () => {
    setFormData({
      ...formData,
      items: [...formData.items, { productId: '', quantity: 1, price: 0 }]
    });
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...formData.items];
    newItems[index][field] = value;
    
    if (field === 'productId') {
      const product = products.find(p => p._id === value);
      if (product) {
        newItems[index].price = product.price;
      }
    }
    
    setFormData({ ...formData, items: newItems });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        shopId: formData.shopId,
        products: formData.items.map(i => ({
          productId: i.productId,
          quantity: Number(i.quantity),
          price: Number(i.price)
        })),
        note: formData.note
      };
      
      await api.post('/orders', payload);
      toast.success('Buyurtma saqlandi');
      setIsModalOpen(false);
      setFormData({ shopId: '', items: [{ productId: '', quantity: 1, price: 0 }], note: '' });
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Xatolik yuz berdi');
    }
  };

  const totalAmount = formData.items.reduce((acc, item) => acc + (item.quantity * item.price), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Buyurtmalar</h1>
          <p className="text-slate-500 dark:text-slate-400">Barcha mahsulot tarqatish tarixi</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-primary-600 hover:bg-primary-700 text-white px-5 py-3 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-primary-600/20"
        >
          <Plus size={20} />
          <span>Yangi buyurtma</span>
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4 font-semibold">Do'kon</th>
                <th className="px-6 py-4 font-semibold">Sana</th>
                <th className="px-6 py-4 font-semibold">Holati</th>
                <th className="px-6 py-4 font-semibold text-right">Umumiy summa</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
              {orders.map((order) => (
                <tr key={order._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-slate-100 dark:bg-slate-800 rounded-lg text-slate-500 dark:text-slate-400">
                        <Store size={18} />
                      </div>
                      <span className="font-medium text-slate-900 dark:text-white">{order.shopId?.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-500 dark:text-slate-400">
                    {format(new Date(order.date), 'dd.MM.yyyy HH:mm')}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                      order.status === 'paid' ? 'bg-emerald-50 dark:bg-emerald-900/10 text-emerald-600' :
                      order.status === 'partially_paid' ? 'bg-amber-50 dark:bg-amber-900/10 text-amber-600' :
                      'bg-red-50 dark:bg-red-900/10 text-red-600'
                    }`}>
                      {order.status === 'paid' ? 'To\'langan' : 'To\'lanmagan'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right font-bold text-slate-900 dark:text-white">
                    {order.totalAmount.toLocaleString()} so'm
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
              className="relative bg-white dark:bg-slate-900 w-full max-w-2xl md:rounded-3xl rounded-t-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
            >
              <div className="w-12 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full mx-auto mt-4 md:hidden" />
              
              <div className="p-6 md:p-8 overflow-y-auto flex-1">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold dark:text-white">Yangi buyurtma</h2>
                  <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full text-slate-400"><X size={24} /></button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Do'kon</label>
                    <select
                      required
                      className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl outline-none focus:ring-2 focus:ring-primary-500/20 dark:text-white text-lg"
                      value={formData.shopId}
                      onChange={(e) => setFormData({ ...formData, shopId: e.target.value })}
                    >
                      <option value="">Tanlang...</option>
                      {shops.map(shop => <option key={shop._id} value={shop._id}>{shop.name}</option>)}
                    </select>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                      <h3 className="font-bold text-slate-900 dark:text-white">Mahsulotlar</h3>
                      <button type="button" onClick={handleAddItem} className="text-sm font-bold text-primary-600">+ Qo'shish</button>
                    </div>

                    {formData.items.map((item, index) => (
                      <div key={index} className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-700 space-y-4 relative group">
                        <select
                          required
                          className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-sm outline-none dark:text-white"
                          value={item.productId}
                          onChange={(e) => handleItemChange(index, 'productId', e.target.value)}
                        >
                          <option value="">Mahsulotni tanlang...</option>
                          {products.map(p => <option key={p._id} value={p._id}>{p.name} ({p.stock} {p.unit})</option>)}
                        </select>
                        <div className="grid grid-cols-2 gap-4">
                          <input required type="number" placeholder="Soni" className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-sm outline-none dark:text-white" value={item.quantity} onChange={(e) => handleItemChange(index, 'quantity', e.target.value)} />
                          <input required type="number" placeholder="Narxi" className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-sm outline-none dark:text-white" value={item.price} onChange={(e) => handleItemChange(index, 'price', e.target.value)} />
                        </div>
                        {formData.items.length > 1 && (
                          <button type="button" onClick={() => setFormData({ ...formData, items: formData.items.filter((_, i) => i !== index) })} className="absolute -top-2 -right-2 bg-red-100 text-red-600 p-2 rounded-full shadow-md hover:bg-red-200 transition-colors">
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Izoh</label>
                    <textarea className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl outline-none dark:text-white min-h-[100px]" value={formData.note} onChange={(e) => setFormData({ ...formData, note: e.target.value })} />
                  </div>
                </form>
              </div>

              <div className="p-6 md:p-8 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-100 dark:border-slate-700">
                <div className="flex justify-between items-center mb-6">
                  <span className="text-slate-500 dark:text-slate-400 font-medium text-lg">Jami summa:</span>
                  <span className="text-2xl font-black text-slate-900 dark:text-white">{totalAmount.toLocaleString()} so'm</span>
                </div>
                <div className="flex gap-4">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-4.5 border border-slate-200 dark:border-slate-700 rounded-2xl font-bold dark:text-white">Bekor qilish</button>
                  <button type="submit" onClick={handleSubmit} className="flex-1 py-4.5 bg-primary-600 text-white rounded-2xl font-bold shadow-xl shadow-primary-600/20">Saqlash</button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Orders;
