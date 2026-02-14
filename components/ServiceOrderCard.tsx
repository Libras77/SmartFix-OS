
import React from 'react';
import { ServiceOrder, OSStatus } from '../types';
import { Smartphone, ChevronRight, Banknote } from 'lucide-react';
import { Language, translations } from '../i18n';

interface ServiceOrderCardProps {
  os: ServiceOrder;
  onClick?: () => void;
  language: Language;
}

const ServiceOrderCard: React.FC<ServiceOrderCardProps> = ({ os, onClick, language }) => {
  const t = translations[language];

  const getStatusStyle = (status: OSStatus) => {
    switch(status) {
      case OSStatus.EM_ABERTO: 
        return 'bg-blue-400 dark:bg-sky-500'; 
      case OSStatus.EM_MANUTENCAO: 
        return 'bg-[#f59e0b] dark:bg-purple-600';
      case OSStatus.FINALIZADO: 
        return 'bg-[#8b5cf6] dark:bg-red-600';
      case OSStatus.CONCLUIDO:
        return 'bg-emerald-500';
      default: 
        return 'bg-slate-400';
    }
  };

  const getStatusLabel = (status: OSStatus) => {
    switch(status) {
      case OSStatus.EM_ABERTO: return 'AGUARDANDO';
      case OSStatus.EM_MANUTENCAO: return t.open;
      case OSStatus.FINALIZADO: return t.preApproved;
      case OSStatus.CONCLUIDO: return t.concluded;
      default: return status;
    }
  };

  return (
    <div 
      onClick={onClick}
      className="bg-white dark:bg-[#1e293b] border border-slate-100 dark:border-slate-800 rounded-[24px] p-5 active:scale-[0.98] transition-all cursor-pointer shadow-sm shadow-slate-200/40 dark:shadow-none"
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-[#3b82f6] font-bold text-[19px] leading-none tracking-tight">{os.id}</span>
        <div className={`flex items-center gap-1 ${getStatusStyle(os.status)} pl-3 pr-2 py-1.5 rounded-lg transition-colors`}>
          <span className="text-white text-[10px] font-black uppercase tracking-tight">
            {getStatusLabel(os.status)}
          </span>
          <ChevronRight size={14} className="text-white/80" />
        </div>
      </div>

      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="text-slate-300 dark:text-slate-600">
            <Smartphone size={18} strokeWidth={1.5} />
          </div>
          <div className="text-[14px] flex items-center">
            <span className="font-bold text-slate-700 dark:text-white">{os.brand} {os.model}</span>
            <span className="mx-1.5 text-slate-300 dark:text-slate-700 font-bold">·</span>
            <span className="text-slate-400 dark:text-slate-500 font-medium truncate max-w-[80px]">
              {os.customer}
            </span>
          </div>
        </div>
        
        {os.value && (
          <div className="flex items-center gap-1 bg-emerald-50 dark:bg-emerald-900/20 px-3 py-1 rounded-full border border-emerald-100 dark:border-emerald-800">
            <Banknote size={14} className="text-emerald-500" />
            <span className="text-[12px] font-black text-emerald-600 dark:text-emerald-400">
              {t.currency} {Number(os.value).toFixed(2)}
            </span>
          </div>
        )}
      </div>

      <div className="bg-[#f8fafc] dark:bg-[#0f172a] rounded-2xl p-4 border border-slate-50 dark:border-slate-800 transition-colors">
        <p className="text-[13px] text-slate-400 dark:text-slate-500 font-medium">
          <span className="font-bold text-slate-600 dark:text-slate-400">{t.defect}:</span> {os.defect}
        </p>
      </div>
    </div>
  );
};

export default ServiceOrderCard;
