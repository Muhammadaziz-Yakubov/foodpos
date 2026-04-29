import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { Plus, Search, Phone, Edit2, Trash2, ExternalLink, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';

const ShopsList = () => {
  const [shops, setShops] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingShop, setEditingShop] = useState(null);
  const [formData, setFormData] = useState({ name: '', phone: '' });
  const { user } = useAuth();

  useEffect(() => {
    fetchShops();
  }, []);

  const fetchShops = async () => {
    try {
      const response = await api.get('/shops');
      setShops(response.data);
    } catch (error) {
      toast.error('Ma\'lumotlarni yuklashda xatolik');
    }
  };

  const handleOpenModal = (shop = null) => {
    if (shop) {
      setEditingShop(shop);
      setFormData({ name: shop.name, phone: shop.phone || '' });
    } else {
      setEditingShop(null);
      setFormData({ name: '', phone: '' });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingShop) {
        await api.put(`/shops/${editingShop._id}`, formData);
        toast.success('Do\'kon yangilandi');
      } else {
        await api.post('/shops', formData);
        toast.success('Yangi do\'kon qo\'shildi');
      }
      fetchShops();
      setIsModalOpen(false);
    } catch (error) {
      toast.error('Xatolik yuz berdi');
    }
  };

  const filteredShops = shops.filter(shop =>
    shop.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (shop.phone && shop.phone.includes(searchTerm))
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight">Do'konlar</h1>
          <p className="text-sm font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mt-1">{shops.length} ta hamkor</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="bg-primary-600 hover:bg-primary-700 text-white p-3 md:px-6 md:py-3 rounded-[1.5rem] flex items-center gap-2 transition-all shadow-xl shadow-primary-600/30 active:scale-95"
        >
          <Plus size={24} strokeWidth={3} />
          <span className="hidden md:inline font-black text-sm uppercase tracking-wider">Yangi qo'shish</span>
        </button>
      </div>

      <div className="relative group">
        <div className="absolute inset-0 bg-primary-500/5 rounded-[2rem] blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
        <div className="relative">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400" size={24} />
          <input
            type="text"
            placeholder="Do'konlarni qidirish..."
            className="w-full pl-16 pr-6 py-5 bg-white dark:bg-slate-900 border-2 border-white dark:border-slate-800 rounded-[2rem] focus:ring-4 focus:ring-primary-500/10 outline-none shadow-[0_8px_30px_rgb(0,0,0,0.02)] text-lg font-medium transition-all dark:text-white placeholder:text-slate-300"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredShops.map((shop) => (
          <div key={shop._id} className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-white dark:border-slate-800 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_20px_50px_rgb(0,0,0,0.08)] transition-all duration-500 group relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary-500/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-700" />
            
            <div className="flex justify-between items-start mb-6 relative">
              <div className="min-w-0 flex-1">
                <h3 className="text-xl font-black text-slate-900 dark:text-white truncate tracking-tight">{shop.name}</h3>
                <div className="flex items-center gap-2 text-slate-400 dark:text-slate-500 text-sm font-bold mt-2">
                  <div className="p-1.5 bg-slate-50 dark:bg-slate-800 rounded-lg">
                    <Phone size={14} className="shrink-0" />
                  </div>
                  <span className="truncate">{shop.phone || 'Noma\'lum'}</span>
                </div>
              </div>
              <div className="flex gap-2 ml-4">
                <button onClick={() => handleOpenModal(shop)} className="p-3 bg-slate-50 dark:bg-slate-800 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-2xl text-slate-400 hover:text-primary-600 transition-all"><Edit2 size={18} /></button>
              </div>
            </div>
            
            <div className="pt-6 border-t border-slate-50 dark:border-slate-800 flex items-center justify-between relative">
              <div>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase font-black tracking-widest mb-1">Balans</p>
                <p className={`text-2xl font-black tracking-tighter ${shop.totalDebt > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                  {shop.totalDebt.toLocaleString()} <span className="text-xs font-bold uppercase opacity-50">so'm</span>
                </p>
              </div>
              <Link to={`/shops/${shop._id}`} className="bg-primary-600 hover:bg-primary-700 p-4 rounded-2xl text-white shadow-lg shadow-primary-600/30 transition-all active:scale-90">
                <ExternalLink size={24} strokeWidth={3} />
              </Link>
            </div>
          </div>
        ))}
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-end md:items-center justify-center">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsModalOpen(false)} className="absolute inset-0 bg-slate-900/40 backdrop-blur-md" />
            <motion.div 
              initial={{ y: "100%" }} 
              animate={{ y: 0 }} 
              exit={{ y: "100%" }} 
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="relative bg-white dark:bg-slate-900 w-full max-w-xl md:rounded-[3rem] rounded-t-[3rem] shadow-[0_50px_100px_rgba(0,0,0,0.25)] overflow-hidden flex flex-col max-h-[95vh]"
            >
              <div className="w-16 h-2 bg-slate-200 dark:bg-slate-800 rounded-full mx-auto mt-6 md:hidden" />
              
              <div className="p-10">
                <div className="flex justify-between items-center mb-10">
                  <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                    {editingShop ? 'Tahrirlash' : 'Yangi do\'kon'}
                  </h2>
                  <button onClick={() => setIsModalOpen(false)} className="p-3 bg-slate-100 dark:bg-slate-800 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-2xl text-slate-400 hover:text-red-500 transition-all"><X size={24} strokeWidth={3} /></button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-8">
                  <div>
                    <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Do'kon nomi</label>
                    <input
                      required
                      autoFocus
                      className="w-full px-6 py-5 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-primary-500 rounded-3xl outline-none text-xl font-bold transition-all dark:text-white"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Telefon raqami</label>
                    <input
                      type="text"
                      className="w-full px-6 py-5 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-primary-500 rounded-3xl outline-none text-xl font-bold transition-all dark:text-white"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    />
                  </div>
                  <div className="flex gap-4 pt-4">
                    <button
                      type="button"
                      onClick={() => setIsModalOpen(false)}
                      className="flex-1 py-5 border-2 border-slate-100 dark:border-slate-800 rounded-3xl font-black text-slate-400 uppercase tracking-widest hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
                    >
                      Bekor qilish
                    </button>
                    <button
                      type="submit"
                      className="flex-2 py-5 bg-primary-600 text-white rounded-3xl font-black uppercase tracking-widest shadow-2xl shadow-primary-600/40 hover:bg-primary-700 transition-all active:scale-95"
                    >
                      Saqlash
                    </button>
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

export default ShopsList;
