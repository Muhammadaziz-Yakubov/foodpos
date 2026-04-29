import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { Plus, Search, Edit2, Trash2, X, Package } from 'lucide-react';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

const Inventory = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    unit: 'dona',
    stock: 0
  });

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await api.get('/products');
      setProducts(response.data);
    } catch (error) {
      toast.error('Mahsulotlarni yuklashda xatolik');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (product = null) => {
    if (product) {
      setEditingProduct(product);
      setFormData({
        name: product.name,
        price: product.price,
        unit: product.unit,
        stock: product.stock
      });
    } else {
      setEditingProduct(null);
      setFormData({ name: '', price: '', unit: 'dona', stock: 0 });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        await api.put(`/products/${editingProduct._id}`, formData);
        toast.success('Mahsulot yangilandi');
      } else {
        await api.post('/products', formData);
        toast.success('Mahsulot qo\'shildi');
      }
      fetchProducts();
      setIsModalOpen(false);
    } catch (error) {
      toast.error('Xatolik yuz berdi');
    }
  };

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight">Omborxona</h1>
          <p className="text-sm font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mt-1">{products.length} turdagi mahsulot</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="bg-primary-600 text-white p-3 md:px-6 md:py-3 rounded-[1.5rem] flex items-center gap-2 shadow-xl shadow-primary-600/30 active:scale-95"
        >
          <Plus size={24} strokeWidth={3} />
          <span className="hidden md:inline font-black text-sm uppercase tracking-wider">Qo'shish</span>
        </button>
      </div>

      <div className="relative group">
        <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400" size={24} />
        <input
          type="text"
          placeholder="Mahsulotlarni qidirish..."
          className="w-full pl-16 pr-6 py-5 bg-white dark:bg-slate-900 border-2 border-white dark:border-slate-800 rounded-[2rem] focus:ring-4 focus:ring-primary-500/10 outline-none shadow-[0_8px_30px_rgb(0,0,0,0.02)] text-lg font-medium transition-all dark:text-white placeholder:text-slate-300"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-white dark:border-slate-800 shadow-[0_20px_50px_rgba(0,0,0,0.02)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left hidden md:table">
            <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-400 dark:text-slate-500 text-[10px] uppercase font-black tracking-widest">
              <tr>
                <th className="px-8 py-6">Mahsulot</th>
                <th className="px-8 py-6">Narxi</th>
                <th className="px-8 py-6">Birlik</th>
                <th className="px-8 py-6">Qoldiq</th>
                <th className="px-8 py-6 text-right">Amallar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-800/50">
              {filteredProducts.map((p) => (
                <tr key={p._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors group">
                  <td className="px-8 py-5 font-black text-slate-900 dark:text-white">{p.name}</td>
                  <td className="px-8 py-5 font-bold text-slate-600 dark:text-slate-400">{p.price.toLocaleString()} so'm</td>
                  <td className="px-8 py-5 font-bold text-slate-400 dark:text-slate-500 uppercase text-xs">{p.unit}</td>
                  <td className="px-8 py-5">
                    <span className={`px-4 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider ${p.stock < 10 ? 'bg-red-50 dark:bg-red-900/20 text-red-600' : 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600'}`}>
                      {p.stock} {p.unit}
                    </span>
                  </td>
                  <td className="px-8 py-5 text-right">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => handleOpenModal(p)} className="p-3 bg-slate-50 dark:bg-slate-800 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-2xl text-slate-400 hover:text-primary-600 transition-all"><Edit2 size={18} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="md:hidden divide-y divide-slate-50 dark:divide-slate-800">
            {filteredProducts.map((p) => (
              <div key={p._id} className="p-6 flex justify-between items-center bg-white dark:bg-slate-900">
                <div className="min-w-0 flex-1">
                  <h3 className="font-black text-slate-900 dark:text-white truncate tracking-tight">{p.name}</h3>
                  <div className="flex gap-3 text-xs font-bold text-slate-400 dark:text-slate-500 mt-2">
                    <span>{p.price.toLocaleString()} so'm</span>
                    <span>•</span>
                    <span className="uppercase">{p.unit}</span>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className={`px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-wider ${p.stock < 10 ? 'bg-red-50 dark:bg-red-900/20 text-red-600' : 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600'}`}>
                    {p.stock}
                  </span>
                  <button onClick={() => handleOpenModal(p)} className="p-3 bg-slate-50 dark:bg-slate-800 rounded-2xl text-slate-400"><Edit2 size={20} /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-end md:items-center justify-center">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsModalOpen(false)} className="absolute inset-0 bg-slate-900/40 backdrop-blur-md" />
            <motion.div 
              initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="relative bg-white dark:bg-slate-900 w-full max-w-xl md:rounded-[3rem] rounded-t-[3rem] shadow-2xl overflow-hidden flex flex-col max-h-[95vh]"
            >
              <div className="w-16 h-2 bg-slate-200 dark:bg-slate-800 rounded-full mx-auto mt-6 md:hidden" />
              <div className="p-10">
                <div className="flex justify-between items-center mb-10">
                  <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">{editingProduct ? 'Tahrirlash' : 'Yangi mahsulot'}</h2>
                  <button onClick={() => setIsModalOpen(false)} className="p-3 bg-slate-100 dark:bg-slate-800 rounded-2xl text-slate-400"><X size={24} strokeWidth={3} /></button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-8">
                  <div>
                    <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Nomi</label>
                    <input required autoFocus className="w-full px-6 py-5 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-primary-500 rounded-3xl outline-none text-xl font-bold transition-all dark:text-white" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
                  </div>
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Narxi</label>
                      <input required type="number" className="w-full px-6 py-5 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-primary-500 rounded-3xl outline-none text-xl font-bold transition-all dark:text-white" value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} />
                    </div>
                    <div>
                      <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Birlik</label>
                      <select className="w-full px-6 py-5 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-primary-500 rounded-3xl outline-none text-xl font-bold transition-all dark:text-white" value={formData.unit} onChange={(e) => setFormData({ ...formData, unit: e.target.value })}>
                        <option value="kg">kg</option>
                        <option value="dona">dona</option>
                        <option value="litr">litr</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Qoldiq</label>
                    <input required type="number" className="w-full px-6 py-5 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-primary-500 rounded-3xl outline-none text-xl font-bold transition-all dark:text-white" value={formData.stock} onChange={(e) => setFormData({ ...formData, stock: e.target.value })} />
                  </div>
                  <div className="flex gap-4 pt-4">
                    <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-5 border-2 border-slate-100 dark:border-slate-800 rounded-3xl font-black text-slate-400 uppercase tracking-widest hover:bg-slate-50 transition-all">Bekor qilish</button>
                    <button type="submit" className="flex-2 py-5 bg-primary-600 text-white rounded-3xl font-black uppercase tracking-widest shadow-2xl shadow-primary-600/40 active:scale-95 transition-all">Saqlash</button>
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

export default Inventory;
