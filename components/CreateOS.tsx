
import React, { useState } from 'react';
import { ChevronLeft, X, Smartphone, User, MessageSquare, Save, Laptop, Watch, Tablet as TabletIcon, Layers, Banknote } from 'lucide-react';
import { Language, translations } from '../i18n';
import { ServiceOrder, OSStatus } from '../types';

interface CreateOSProps {
  onClose: () => void;
  onSave: (os: ServiceOrder) => void;
  language: Language;
  nextId: string;
}

const CreateOS: React.FC<CreateOSProps> = ({ onClose, onSave, language, nextId }) => {
  const t = translations[language];
  const [formData, setFormData] = useState({
    customer: '',
    brand: '',
    model: '',
    defect: '',
    type: 'smartphone',
    value: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.customer.trim() || !formData.model.trim() || !formData.brand.trim()) {
      alert("Por favor, preencha todos os campos obrigatórios.");
      return;
    }

    const newOS: ServiceOrder = {
      id: nextId,
      ...formData,
      status: OSStatus.EM_ABERTO,
      date: new Date().toLocaleDateString('pt-BR'),
    };

    onSave(newOS);
  };

  const types = [
    { id: 'smartphone', label: t.smartphone, icon: Smartphone },
    { id: 'tablet', label: t.tablet, icon: TabletIcon },
    { id: 'notebook', label: t.notebook, icon: Laptop },
    { id: 'watch', label: t.watch, icon: Watch },
    { id: 'outro', label: t.other, icon: Layers },
  ];

  return (
    <div className="fixed inset-0 bg-[#fcfdfe] dark:bg-[#0f172a] z-[100] flex flex-col font-sans antialiased transition-colors duration-300">
      <header className="bg-white dark:bg-[#1e293b] px-5 py-4 flex items-center justify-between border-b border-slate-100 dark:border-slate-800 transition-colors">
        <button onClick={onClose} className="p-1 text-slate-400 dark:text-slate-500">
          <ChevronLeft size={28} />
        </button>
        <h2 className="text-[13px] font-black text-slate-800 dark:text-white tracking-widest uppercase text-center flex-1">
          {t.newRegistration}
        </h2>
        <button onClick={onClose} className="p-1 text-slate-300 dark:text-slate-600">
          <X size={28} />
        </button>
      </header>

      <div className="flex-1 overflow-y-auto p-6 space-y-8 pb-32">
        <form id="os-form" onSubmit={handleSubmit} className="space-y-6">
          {/* Cliente */}
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">{t.customer}</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-300 dark:text-slate-600">
                <User size={18} />
              </div>
              <input
                type="text"
                required
                value={formData.customer}
                onChange={(e) => setFormData({ ...formData, customer: e.target.value })}
                className="w-full bg-white dark:bg-[#1e293b] border border-slate-100 dark:border-slate-800 rounded-2xl py-4 pl-12 pr-4 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all shadow-sm"
                placeholder="Nome do Cliente"
              />
            </div>
          </div>

          {/* Tipo de Aparelho */}
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">{t.type}</label>
            <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
              {types.map((type) => (
                <button
                  key={type.id}
                  type="button"
                  onClick={() => setFormData({ ...formData, type: type.id })}
                  className={`flex-shrink-0 flex flex-col items-center justify-center w-24 h-24 rounded-2xl font-bold text-[10px] uppercase transition-all border ${
                    formData.type === type.id 
                      ? 'bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-500/20' 
                      : 'bg-white dark:bg-[#1e293b] text-slate-400 border-slate-100 dark:border-slate-800'
                  }`}
                >
                  <type.icon size={24} className="mb-2" />
                  {type.label}
                </button>
              ))}
            </div>
          </div>

          {/* Dispositivo e Valor */}
          <div className="space-y-4">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">{t.device}</p>
            <div className="grid grid-cols-2 gap-4">
              <input
                type="text"
                required
                value={formData.brand}
                onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                className="w-full bg-white dark:bg-[#1e293b] border border-slate-100 dark:border-slate-800 rounded-2xl py-4 px-4 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all shadow-sm"
                placeholder={t.brand}
              />
              <input
                type="text"
                required
                value={formData.model}
                onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                className="w-full bg-white dark:bg-[#1e293b] border border-slate-100 dark:border-slate-800 rounded-2xl py-4 px-4 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all shadow-sm"
                placeholder={t.model}
              />
            </div>

            <div className="space-y-2 pt-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">{t.serviceValue}</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-blue-500">
                  <Banknote size={18} />
                </div>
                <input
                  type="number"
                  step="0.01"
                  value={formData.value}
                  onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                  className="w-full bg-white dark:bg-[#1e293b] border border-slate-100 dark:border-slate-800 rounded-2xl py-4 pl-12 pr-4 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all shadow-sm font-bold text-lg"
                  placeholder="0.00"
                />
                <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
                  <span className="text-slate-400 font-bold">{t.currency}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Defeito */}
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">{t.defect}</label>
            <div className="relative">
              <div className="absolute top-4 left-4 text-slate-300 dark:text-slate-600">
                <MessageSquare size={18} />
              </div>
              <textarea
                required
                value={formData.defect}
                onChange={(e) => setFormData({ ...formData, defect: e.target.value })}
                className="w-full bg-white dark:bg-[#1e293b] border border-slate-100 dark:border-slate-800 rounded-2xl py-4 pl-12 pr-4 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all resize-none h-32 shadow-sm"
                placeholder="Descreva o problema relatado..."
              />
            </div>
          </div>
        </form>
      </div>

      <footer className="p-4 bg-white dark:bg-[#1e293b] border-t border-slate-50 dark:border-slate-800 flex gap-4 fixed bottom-0 left-0 right-0 z-50 transition-colors">
        <button 
          type="button"
          onClick={onClose}
          className="flex-1 py-4 bg-slate-50 dark:bg-slate-800 text-slate-500 rounded-[22px] font-black text-[12px] uppercase flex items-center justify-center gap-2 border border-slate-100 dark:border-slate-700 active:scale-95 transition-all"
        >
          {t.cancel}
        </button>
        <button 
          form="os-form"
          type="submit"
          className="flex-[2] py-4 bg-[#3b82f6] text-white rounded-[22px] font-black text-[12px] uppercase flex items-center justify-center gap-2 shadow-xl shadow-blue-500/30 active:scale-95 transition-all"
        >
          <Save size={20} strokeWidth={2.5} /> {t.save}
        </button>
      </footer>
    </div>
  );
};

export default CreateOS;
