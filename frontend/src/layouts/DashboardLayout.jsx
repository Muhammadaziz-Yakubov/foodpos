import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, Store, Package, ShoppingCart, 
  Wallet, History, LogOut, User, Plus,
  PlusCircle, ChevronRight, Moon, Sun
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

const SidebarItem = ({ icon: Icon, label, path, active }) => (
  <Link
    to={path}
    className={cn(
      "flex items-center gap-3 px-5 py-4 rounded-2xl transition-all duration-300 group",
      active 
        ? "bg-primary-600 text-white shadow-xl shadow-primary-600/20" 
        : "text-slate-500 hover:bg-primary-50 hover:text-primary-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
    )}
  >
    <Icon size={20} className={active ? "text-white" : "text-slate-400 group-hover:text-primary-600 dark:group-hover:text-white"} />
    <span className="font-bold text-sm tracking-tight">{label}</span>
  </Link>
);

const DashboardLayout = ({ children }) => {
  const [isActionMenuOpen, setIsActionMenuOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark';
  });
  
  const location = useLocation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  const toggleTheme = () => setIsDarkMode(!isDarkMode);

  const menuItems = [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/' },
    { label: 'Shops', icon: Store, path: '/shops' },
    { label: 'Inventory', icon: Package, path: '/inventory' },
    { label: 'History', icon: History, path: '/orders' },
  ];

  const quickActions = [
    { label: 'Yangi Buyurtma', icon: ShoppingCart, path: '/orders', color: 'bg-blue-600' },
    { label: 'To\'lov Olish', icon: Wallet, path: '/payments', color: 'bg-emerald-600' },
    { label: 'Yangi Do\'kon', icon: PlusCircle, path: '/shops', color: 'bg-purple-600' },
  ];

  return (
    <div className={cn("min-h-screen transition-all duration-500", isDarkMode ? "dark bg-slate-950" : "bg-[#f8fafc]")}>
      <div className="flex min-h-screen text-slate-700 dark:text-slate-50">
        
        {/* Sidebar (Desktop) */}
        <aside className="hidden lg:flex flex-col w-72 bg-white/50 dark:bg-slate-900/50 backdrop-blur-2xl border-r border-slate-100 dark:border-slate-800 p-8 h-screen sticky top-0">
          <div className="flex items-center gap-3 mb-12 px-2">
            <div className="bg-primary-600 p-2.5 rounded-[1.2rem] text-white shadow-lg shadow-primary-600/30">
              <Package size={26} strokeWidth={2.5} />
            </div>
            <span className="text-2xl font-black text-slate-900 dark:text-white tracking-tighter">
              FoodPos
            </span>
          </div>

          <nav className="flex-1 space-y-2">
            {menuItems.map((item) => (
              <SidebarItem
                key={item.path}
                {...item}
                active={location.pathname === item.path}
              />
            ))}
          </nav>

          <div className="pt-8 mt-auto space-y-3">
             <div className="p-4 bg-primary-50 dark:bg-primary-900/10 rounded-2xl border border-primary-100 dark:border-primary-800/30">
                <p className="text-[10px] font-black text-primary-600 uppercase tracking-widest mb-1">Status</p>
                <div className="flex items-center gap-2">
                   <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                   <span className="text-xs font-bold text-slate-600 dark:text-slate-300">Tizim faol</span>
                </div>
             </div>

         
            <button 
              onClick={() => { logout(); navigate('/login'); }}
              className="w-full flex items-center gap-3 px-5 py-4 rounded-2xl text-red-500 hover:bg-red-50 transition-colors font-bold text-sm"
            >
              <LogOut size={18} />
              Chiqish
            </button>
          </div>
        </aside>

        <div className="flex-1 flex flex-col min-w-0 pb-28 lg:pb-0">
          <header className="h-24 flex items-center justify-between px-8 lg:px-12 sticky top-0 z-40 bg-[#f8fafc]/80 dark:bg-slate-950/80 backdrop-blur-md">
            <span className="text-2xl font-black text-slate-900 dark:text-white lg:hidden">FoodPos</span>
            
            <div className="flex items-center gap-6 ml-auto">
              

            </div>
          </header>

          <main className="flex-1 p-6 lg:p-12 max-w-7xl mx-auto w-full">
            {children}
          </main>
        </div>

        {/* Bottom Navigation (Mobile) */}
        <nav className="fixed bottom-0 left-0 right-0 z-50 lg:hidden px-6 pb-6">
          <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-2xl border border-white dark:border-slate-700/50 rounded-[2.2rem] shadow-[0_20px_60px_rgba(0,0,0,0.08)] h-18 flex items-center justify-around px-4 relative transition-all">
            <Link to="/" className={cn("p-3 rounded-2xl transition-all duration-300", location.pathname === '/' ? "text-primary-600 bg-primary-50 dark:bg-primary-900/20 scale-110" : "text-slate-400")}>
              <LayoutDashboard size={24} />
            </Link>
            <Link to="/shops" className={cn("p-3 rounded-2xl transition-all duration-300", location.pathname === '/shops' ? "text-primary-600 bg-primary-50 dark:bg-primary-900/20 scale-110" : "text-slate-400")}>
              <Store size={24} />
            </Link>
            <div className="relative -top-8">
              <button onClick={() => setIsActionMenuOpen(!isActionMenuOpen)} className={cn("w-16 h-16 rounded-full flex items-center justify-center text-white shadow-2xl transition-all duration-500", isActionMenuOpen ? "bg-slate-900 rotate-45" : "bg-primary-600")}>
                <Plus size={32} strokeWidth={3} />
              </button>
            </div>
            <Link to="/inventory" className={cn("p-3 rounded-2xl transition-all duration-300", location.pathname === '/inventory' ? "text-primary-600 bg-primary-50 dark:bg-primary-900/20 scale-110" : "text-slate-400")}>
              <Package size={24} />
            </Link>
            <Link to="/orders" className={cn("p-3 rounded-2xl transition-all duration-300", location.pathname === '/orders' ? "text-primary-600 bg-primary-50 dark:bg-primary-900/20 scale-110" : "text-slate-400")}>
              <History size={24} />
            </Link>
          </div>
        </nav>

        <AnimatePresence>
          {isActionMenuOpen && (
            <>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsActionMenuOpen(false)} className="fixed inset-0 z-40 bg-slate-900/20 backdrop-blur-sm lg:hidden" />
              <motion.div initial={{ y: 100, opacity: 0 }} animate={{ y: -110, opacity: 1 }} exit={{ y: 100, opacity: 0 }} className="fixed bottom-0 left-0 right-0 z-50 lg:hidden px-8 flex flex-col gap-3">
                {quickActions.map((action, i) => (
                  <motion.button key={action.label} initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: i * 0.05 }} onClick={() => { navigate(action.path); setIsActionMenuOpen(false); }} className="bg-white/95 dark:bg-slate-800 p-4.5 rounded-[1.8rem] shadow-2xl flex items-center gap-4 border border-white dark:border-slate-700 active:scale-95 transition-transform">
                    <div className={cn("p-2.5 rounded-xl text-white shadow-lg", action.color)}>
                      <action.icon size={20} />
                    </div>
                    <span className="font-black text-slate-800 dark:text-white tracking-tight">{action.label}</span>
                    <ChevronRight size={18} className="ml-auto text-slate-300" />
                  </motion.button>
                ))}
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default DashboardLayout;
