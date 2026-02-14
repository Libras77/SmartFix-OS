
import React, { useState, useMemo, useEffect } from 'react';
import { User, ServiceOrder, OSStatus } from '../types';
import { RefreshCcw, LogOut, Wrench, Plus, ChevronLeft } from 'lucide-react';
import ServiceOrderCard from './ServiceOrderCard';
import OSDetail from './OSDetail';
import Profile from './Profile';
import CreateOS from './CreateOS';
import { Language, translations } from '../i18n';

const INITIAL_OS: ServiceOrder[] = [
  { id: '5651', brand: 'Apple', model: 'iPhone 11', type: 'celular', defect: 'Troca de Tela 2ª Linha', status: OSStatus.EM_ABERTO, customer: 'JONATAS OLIVEIRA', date: '25/10/2023', value: '350.00' },
  { id: '5655', brand: 'Motorola', model: 'Moto G8 Power Light', type: 'celular', defect: 'Troca de Bateria', status: OSStatus.EM_MANUTENCAO, customer: 'JOSÉ OLIVEIRA', date: '25/10/2023', value: '180.00' },
  { id: '5654', brand: 'Apple', model: 'Iphone 11', type: 'celular', defect: 'Troca da tela, segunda linha', status: OSStatus.FINALIZADO, customer: 'CARLOS PEREIRA', date: '24/10/2023', value: '350.00' },
];

interface DashboardProps {
  user: User;
  onLogout: () => void;
  isDarkMode: boolean;
  setIsDarkMode: (val: boolean) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  storeName: string;
  setStoreName: (name: string) => void;
  profileImage: string | null;
  setProfileImage: (img: string | null) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ 
  user, 
  onLogout, 
  isDarkMode, 
  setIsDarkMode, 
  language, 
  setLanguage,
  storeName,
  setStoreName,
  profileImage,
  setProfileImage
}) => {
  const [activeFilter, setActiveFilter] = useState<OSStatus>(OSStatus.EM_ABERTO);
  const [serviceOrders, setServiceOrders] = useState<ServiceOrder[]>(() => {
    const saved = localStorage.getItem('smartfix_os_list');
    return saved ? JSON.parse(saved) : INITIAL_OS;
  });
  const [selectedOS, setSelectedOS] = useState<ServiceOrder | null>(null);
  const [view, setView] = useState<'orders' | 'profile' | 'create' | 'history'>('orders');

  const t = translations[language];

  // Persiste a lista de OS sempre que houver alteração
  useEffect(() => {
    localStorage.setItem('smartfix_os_list', JSON.stringify(serviceOrders));
  }, [serviceOrders]);

  const filteredOrders = useMemo(() => {
    return serviceOrders.filter(os => os.status === activeFilter);
  }, [activeFilter, serviceOrders]);

  const historyOrders = useMemo(() => {
    return serviceOrders.filter(os => os.status === OSStatus.CONCLUIDO);
  }, [serviceOrders]);

  const counts = useMemo(() => {
    return {
      awaiting: serviceOrders.filter(os => os.status === OSStatus.EM_ABERTO).length,
      working: serviceOrders.filter(os => os.status === OSStatus.EM_MANUTENCAO).length,
      unpaid: serviceOrders.filter(os => os.status === OSStatus.FINALIZADO).length,
    };
  }, [serviceOrders]);

  const handleCreateOS = (newOS: ServiceOrder) => {
    setServiceOrders([newOS, ...serviceOrders]);
    setView('orders');
    setActiveFilter(OSStatus.EM_ABERTO);
  };

  const handleUpdateOS = (updatedOS: ServiceOrder) => {
    setServiceOrders(prev => prev.map(os => os.id === updatedOS.id ? updatedOS : os));
    if (selectedOS && selectedOS.id === updatedOS.id) {
      setSelectedOS(updatedOS);
    }
  };

  if (selectedOS) {
    return (
      <OSDetail 
        os={selectedOS} 
        onClose={() => setSelectedOS(null)} 
        onUpdate={handleUpdateOS}
        language={language} 
        isDarkMode={isDarkMode} 
      />
    );
  }

  if (view === 'profile') {
    return (
      <Profile 
        onBack={() => setView('orders')} 
        isDarkMode={isDarkMode} 
        setIsDarkMode={setIsDarkMode} 
        language={language} 
        setLanguage={setLanguage}
        storeName={storeName}
        setStoreName={setStoreName}
        profileImage={profileImage}
        setProfileImage={setProfileImage}
        onViewHistory={() => setView('history')}
      />
    );
  }

  if (view === 'create') {
    return (
      <CreateOS 
        onClose={() => setView('orders')} 
        onSave={handleCreateOS} 
        language={language} 
        nextId={(serviceOrders.length + 5600 + Math.floor(Math.random() * 100)).toString()}
      />
    );
  }

  if (view === 'history') {
    return (
      <div className="flex flex-col min-h-screen bg-[#fcfdfe] dark:bg-[#0f172a] transition-colors">
        <header className="bg-white dark:bg-[#1e293b] px-6 py-5 flex items-center border-b border-slate-50 dark:border-slate-800">
          <button onClick={() => setView('orders')} className="p-2 text-slate-400 dark:text-slate-500 mr-2">
            <ChevronLeft size={24} />
          </button>
          <h2 className="text-xl font-bold text-slate-800 dark:text-white">{t.historyTitle}</h2>
        </header>
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4">
          {historyOrders.map(os => (
            <ServiceOrderCard key={os.id} os={os} onClick={() => setSelectedOS(os)} language={language} />
          ))}
          {historyOrders.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 opacity-20">
              <RefreshCcw size={48} />
              <p className="mt-4 font-bold">Nenhum serviço no histórico</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#fcfdfe] dark:bg-[#0f172a] font-sans antialiased transition-colors duration-300 relative">
      <main className="flex-1 flex flex-col min-h-screen overflow-hidden">
        {/* Header */}
        <header className="bg-white dark:bg-[#1e293b] px-6 py-5 flex items-center justify-between border-b border-slate-50 dark:border-slate-800 transition-colors">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setView('profile')}
              className="w-12 h-12 bg-blue-50 dark:bg-blue-900/30 rounded-2xl flex items-center justify-center text-[#3b82f6] hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors active:scale-95 overflow-hidden shadow-sm"
            >
              {profileImage ? (
                <img src={profileImage} alt="Store Logo" className="w-full h-full object-cover" />
              ) : (
                <Wrench size={22} strokeWidth={2.5} />
              )}
            </button>
            <div className="flex flex-col text-left">
              <h2 className="text-xl font-bold text-slate-800 dark:text-white tracking-tight leading-none truncate max-w-[150px]">
                {storeName}
              </h2>
              <p className="text-[13px] text-slate-400 dark:text-slate-400 font-medium mt-1">{t.hello}, {user.name}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="p-2 text-slate-300 dark:text-slate-500">
              <RefreshCcw size={20} />
            </button>
            <button onClick={onLogout} className="w-10 h-10 bg-[#ef4444] text-white rounded-xl flex items-center justify-center shadow-lg shadow-red-500/20 active:scale-95 transition-all">
              <LogOut size={20} />
            </button>
          </div>
        </header>

        {/* Filtros */}
        <div className="bg-white dark:bg-[#1e293b] px-6 py-4 flex items-center gap-6 overflow-x-auto no-scrollbar border-b border-slate-50 dark:border-slate-800 transition-colors">
          <button 
            onClick={() => setActiveFilter(OSStatus.EM_ABERTO)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-full font-bold text-sm transition-all whitespace-nowrap ${
              activeFilter === OSStatus.EM_ABERTO 
                ? 'bg-[#3b82f6] dark:bg-sky-500 text-white shadow-md shadow-blue-500/20' 
                : 'text-slate-400 dark:text-slate-500'
            }`}
          >
            <span>{t.all}</span>
            <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black ${
              activeFilter === OSStatus.EM_ABERTO ? 'bg-white text-blue-600' : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500'
            }`}>
              {counts.awaiting}
            </span>
          </button>

          <button 
            onClick={() => setActiveFilter(OSStatus.EM_MANUTENCAO)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-full font-bold text-sm transition-all whitespace-nowrap ${
              activeFilter === OSStatus.EM_MANUTENCAO 
                ? 'bg-[#3b82f6] dark:bg-purple-600 text-white shadow-md shadow-blue-500/20' 
                : 'text-slate-400 dark:text-slate-500'
            }`}
          >
            <div className={`w-2.5 h-2.5 rounded-full ${activeFilter === OSStatus.EM_MANUTENCAO ? 'bg-white' : 'bg-blue-500'}`} />
            <span>{t.open}</span>
            <span className={`text-[11px] font-bold ml-1 ${activeFilter === OSStatus.EM_MANUTENCAO ? 'text-white/70' : 'text-slate-300'}`}>
              {counts.working}
            </span>
          </button>

          <button 
            onClick={() => setActiveFilter(OSStatus.FINALIZADO)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-full font-bold text-sm transition-all whitespace-nowrap ${
              activeFilter === OSStatus.FINALIZADO 
                ? 'bg-[#3b82f6] dark:bg-red-600 text-white shadow-md shadow-blue-500/20' 
                : 'text-slate-400 dark:text-slate-500'
            }`}
          >
            <div className={`w-2.5 h-2.5 rounded-full ${activeFilter === OSStatus.FINALIZADO ? 'bg-white' : 'bg-purple-500'}`} />
            <span>{t.preApproved}</span>
            <span className={`text-[11px] font-bold ml-1 ${activeFilter === OSStatus.FINALIZADO ? 'text-white/70' : 'text-slate-300'}`}>
              {counts.unpaid}
            </span>
          </button>
        </div>

        {/* Lista de Cards */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4 bg-[#fcfdfe] dark:bg-[#0f172a] transition-colors">
          {filteredOrders.map(os => (
            <ServiceOrderCard key={os.id} os={os} onClick={() => setSelectedOS(os)} language={language} />
          ))}
          {filteredOrders.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 opacity-20">
              <Wrench size={48} />
              <p className="mt-4 font-bold">Nenhuma OS nesta categoria</p>
            </div>
          )}
        </div>

        <button 
          onClick={() => setView('create')}
          className="fixed bottom-8 right-8 w-16 h-16 bg-[#3b82f6] text-white rounded-3xl flex items-center justify-center shadow-2xl shadow-blue-500/40 hover:scale-105 active:scale-95 transition-all group z-[90]"
          title={t.newRegistration}
        >
          <Plus size={32} strokeWidth={3} className="group-hover:rotate-90 transition-transform duration-300" />
        </button>
      </main>
    </div>
  );
};

export default Dashboard;
