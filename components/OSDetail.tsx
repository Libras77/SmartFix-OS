
import React, { useState, useRef } from 'react';
import { ServiceOrder, OSStatus } from '../types';
import { 
  ChevronLeft, X, Smartphone, Lock, Zap, CheckSquare, 
  Pencil, MessageSquare, Camera, Trash2, QrCode, 
  CheckCircle2, AlertTriangle, KeyRound, Save, Check, Banknote
} from 'lucide-react';
import { Language, translations } from '../i18n';

interface ChecklistItem {
  id: string;
  label: string;
  checked: boolean;
}

interface OSDetailProps {
  os: ServiceOrder;
  onClose: () => void;
  onUpdate: (updatedOS: ServiceOrder) => void;
  language: Language;
  isDarkMode: boolean;
}

const OSDetail: React.FC<OSDetailProps> = ({ os, onClose, onUpdate, language, isDarkMode }) => {
  const [activeTab, setActiveTab] = useState<'aparelho' | 'obs' | 'fotos' | 'checklist'>('aparelho');
  const [lockTab, setLockTab] = useState<'text' | 'pattern'>(os.lockType || 'pattern');
  
  const [isEditingDevice, setIsEditingDevice] = useState(false);
  const [editedBrand, setEditedBrand] = useState(os.brand);
  const [editedModel, setEditedModel] = useState(os.model);
  const [editedType, setEditedType] = useState(os.type);
  const [editedValue, setEditedValue] = useState(os.value || '');

  const [pattern, setPattern] = useState<number[]>(() => {
    if (os.lockType === 'pattern' && os.lockValue) {
      try { return JSON.parse(os.lockValue); } catch (e) { return []; }
    }
    return [];
  });

  const [lockPassword, setLockPassword] = useState(os.lockType === 'text' ? os.lockValue || '' : '');
  const [reason, setReason] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  
  const [checklist, setChecklist] = useState<ChecklistItem[]>(os.checklist || [
    { id: '1', label: 'Aparelho liga normalmente', checked: true },
    { id: '2', label: 'Função principal testada', checked: true },
    { id: '3', label: 'Peça substituída funcionando', checked: true },
    { id: '4', label: 'Limpeza realizada', checked: true },
    { id: '5', label: 'Teste final aprovado', checked: false },
  ]);
  
  const [photos, setPhotos] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const t = translations[language];

  const toggleChecklist = (id: string) => {
    setChecklist(prev => prev.map(item => 
      item.id === id ? { ...item, checked: !item.checked } : item
    ));
  };

  const hasUncheckedItems = checklist.some(item => !item.checked);

  const togglePoint = (idx: number) => {
    if (pattern.includes(idx)) {
      if (pattern[pattern.length - 1] === idx) setPattern(pattern.slice(0, -1));
    } else {
      setPattern([...pattern, idx]);
    }
  };

  const getCoords = (idx: number) => ({
    x: (idx % 3) * 33.33 + 16.66,
    y: Math.floor(idx / 3) * 33.33 + 16.66
  });

  const handleSave = () => {
    setIsSaving(true);
    const updatedOS: ServiceOrder = {
      ...os,
      brand: editedBrand,
      model: editedModel,
      type: editedType,
      value: editedValue,
      lockType: lockTab,
      lockValue: lockTab === 'pattern' ? JSON.stringify(pattern) : lockPassword,
      checklist: checklist
    };

    setTimeout(() => {
      onUpdate(updatedOS);
      setIsSaving(false);
      setIsEditingDevice(false);
    }, 600);
  };

  const handleSaveProgress = () => {
    setIsSaving(true);
    const updatedOS: ServiceOrder = {
      ...os,
      brand: editedBrand,
      model: editedModel,
      type: editedType,
      value: editedValue,
      lockType: lockTab,
      lockValue: lockTab === 'pattern' ? JSON.stringify(pattern) : lockPassword,
      checklist: checklist,
      status: OSStatus.FINALIZADO // Aguardar Pagamento
    };

    setTimeout(() => {
      onUpdate(updatedOS);
      setIsSaving(false);
      onClose();
    }, 800);
  };

  const handleFinishOS = () => {
    setIsSaving(true);
    const updatedOS: ServiceOrder = {
      ...os,
      brand: editedBrand,
      model: editedModel,
      type: editedType,
      value: editedValue,
      lockType: lockTab,
      lockValue: lockTab === 'pattern' ? JSON.stringify(pattern) : lockPassword,
      checklist: checklist,
      status: OSStatus.CONCLUIDO // Histórico
    };

    setTimeout(() => {
      onUpdate(updatedOS);
      setIsSaving(false);
      onClose();
    }, 800);
  };

  return (
    <div className="fixed inset-0 bg-[#fcfdfe] dark:bg-[#0f172a] z-[100] flex flex-col font-sans antialiased transition-colors duration-300">
      <header className="bg-white dark:bg-[#1e293b] px-5 py-4 flex items-center justify-between border-b border-slate-100 dark:border-slate-800 transition-colors shadow-sm">
        <button onClick={onClose} className="p-1 text-slate-400 dark:text-slate-500"><ChevronLeft size={28} /></button>
        <div className="flex flex-col items-center">
          <div className="flex items-center gap-2">
            <span className="text-[19px] font-black text-slate-800 dark:text-white">#{os.id}</span>
            <span className="text-white text-[10px] font-black px-3 py-1 rounded-full uppercase bg-blue-600">{os.status}</span>
          </div>
        </div>
        <button onClick={onClose} className="p-1 text-slate-300 dark:text-slate-600"><X size={28} /></button>
      </header>

      <nav className="flex justify-around bg-white dark:bg-[#1e293b] border-b border-slate-50 dark:border-slate-800">
        {[
          { id: 'aparelho', icon: Smartphone, label: t.device.toUpperCase() },
          { id: 'obs', icon: MessageSquare, label: 'OBSERVAÇÕES' },
          { id: 'fotos', icon: Camera, label: 'FOTOS' },
          { id: 'checklist', icon: CheckSquare, label: 'CHECKLIST' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex-1 flex flex-col items-center py-4 gap-2 transition-all border-b-4 ${
              activeTab === tab.id ? 'border-[#3b82f6] text-[#3b82f6]' : 'border-transparent text-slate-300 dark:text-slate-600'
            }`}
          >
            <tab.icon size={22} />
            <span className="text-[9px] font-black tracking-widest">{tab.label}</span>
          </button>
        ))}
      </nav>

      <div className="flex-1 overflow-y-auto p-5 space-y-5 pb-32">
        {activeTab === 'aparelho' && (
          <div className="bg-white dark:bg-[#1e293b] rounded-[28px] p-6 border dark:border-slate-800 shadow-sm">
            <div className="flex items-center justify-between mb-8">
              <span className="font-bold text-slate-700 dark:text-white">{t.device}</span>
              <button onClick={() => setIsEditingDevice(!isEditingDevice)} className="text-[#3b82f6]">
                {isEditingDevice ? <Check size={20} /> : <Pencil size={20} />}
              </button>
            </div>
            
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="col-span-2">
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{t.model}</p>
                 {isEditingDevice ? (
                   <input value={editedModel} onChange={e => setEditedModel(e.target.value)} className="w-full bg-slate-50 dark:bg-[#0f172a] p-2 rounded-xl text-slate-800 dark:text-white" />
                 ) : (
                   <p className="font-bold text-slate-800 dark:text-white">{editedBrand} {editedModel}</p>
                 )}
              </div>
              <div className="col-span-2 mt-4">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{t.serviceValue}</p>
                {isEditingDevice ? (
                  <input type="number" value={editedValue} onChange={e => setEditedValue(e.target.value)} className="w-full bg-slate-50 dark:bg-[#0f172a] p-2 rounded-xl text-blue-600 font-bold" />
                ) : (
                  <p className="text-xl font-black text-blue-600">{t.currency} {editedValue || '0.00'}</p>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'checklist' && (
          <div className="space-y-4 pb-10">
            {checklist.map((item) => (
              <button key={item.id} onClick={() => toggleChecklist(item.id)} className={`w-full flex items-center justify-between p-5 rounded-[22px] border transition-all ${item.checked ? 'bg-green-50 border-green-100 dark:bg-green-900/10' : 'bg-white dark:bg-[#1e293b] border-slate-100 dark:border-slate-800'}`}>
                <span className={`text-[15px] font-bold ${item.checked ? 'text-green-700' : 'text-slate-400'}`}>{item.label}</span>
                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${item.checked ? 'bg-blue-600 border-blue-600' : 'border-slate-200'}`}>{item.checked && <Check size={16} className="text-white" />}</div>
              </button>
            ))}

            <div className="pt-8 flex flex-col gap-4">
               <button onClick={handleSaveProgress} className="w-full py-4 bg-emerald-500 text-white rounded-2xl font-black text-[13px] uppercase flex items-center justify-center gap-3 shadow-xl">
                  <Save size={20} /> {isSaving ? 'Salvando...' : 'Salvar Progresso'}
               </button>
               <button onClick={handleFinishOS} className="w-full py-4 bg-[#3b82f6] text-white rounded-2xl font-black text-[13px] uppercase flex items-center justify-center gap-3 shadow-xl">
                  <CheckCircle2 size={20} /> Finalizar OS
               </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default OSDetail;
