
import React, { useState, useRef, useEffect } from 'react';
import { ServiceOrder, OSStatus } from '../types';
import { 
  ChevronLeft, X, Smartphone, Lock, Zap, CheckSquare, 
  Pencil, MessageSquare, Camera, Trash2, QrCode, 
  CheckCircle2, AlertTriangle, KeyRound, Save, Check, Banknote, Plus
} from 'lucide-react';
import { Language, translations } from '../i18n';

interface ChecklistItem {
  id: string;
  label: string;
  checked: boolean;
  comment?: string;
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
  const [editedValue, setEditedValue] = useState(os.value || '');

  // Pattern Lock State
  const [pattern, setPattern] = useState<number[]>(() => {
    if (os.lockType === 'pattern' && os.lockValue) {
      try { return JSON.parse(os.lockValue); } catch (e) { return []; }
    }
    return [];
  });

  const [lockPassword, setLockPassword] = useState(os.lockType === 'text' ? os.lockValue || '' : '');
  const [isSaving, setIsSaving] = useState(false);
  
  const [checklist, setChecklist] = useState<ChecklistItem[]>(os.checklist || [
    { id: '1', label: 'Aparelho liga normalmente', checked: true },
    { id: '2', label: 'Função principal testada', checked: true },
    { id: '3', label: 'Peça substituída funcionando', checked: true },
    { id: '4', label: 'Limpeza realizada', checked: true },
    { id: '5', label: 'Teste final aprovado', checked: false },
  ]);
  
  const [photos, setPhotos] = useState<string[]>(() => {
    const saved = localStorage.getItem(`os_photos_${os.id}`);
    return saved ? JSON.parse(saved) : [];
  });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const t = translations[language];

  useEffect(() => {
    localStorage.setItem(`os_photos_${os.id}`, JSON.stringify(photos));
  }, [photos, os.id]);

  const toggleChecklist = (id: string) => {
    setChecklist(prev => prev.map(item => 
      item.id === id ? { ...item, checked: !item.checked } : item
    ));
  };

  const updateChecklistComment = (id: string, comment: string) => {
    setChecklist(prev => prev.map(item => 
      item.id === id ? { ...item, comment } : item
    ));
  };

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

  const handleTakePhoto = () => {
    fileInputRef.current?.click();
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotos([...photos, reader.result as string]);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpdateStatus = (newStatus: OSStatus) => {
    setIsSaving(true);
    const updatedOS: ServiceOrder = {
      ...os,
      brand: editedBrand,
      model: editedModel,
      value: editedValue,
      lockType: lockTab,
      lockValue: lockTab === 'pattern' ? JSON.stringify(pattern) : lockPassword,
      checklist: checklist,
      status: newStatus
    };

    setTimeout(() => {
      onUpdate(updatedOS);
      setIsSaving(false);
      onClose();
    }, 800);
  };

  return (
    <div className="fixed inset-0 bg-[#fcfdfe] dark:bg-[#0f172a] z-[100] flex flex-col font-sans antialiased transition-colors duration-300">
      {/* Hidden File Input for Camera */}
      <input 
        type="file" 
        accept="image/*" 
        capture="environment" 
        ref={fileInputRef} 
        onChange={onFileChange} 
        className="hidden" 
      />

      <header className="bg-white dark:bg-[#1e293b] px-5 py-4 flex items-center justify-between border-b border-slate-100 dark:border-slate-800 transition-colors shadow-sm">
        <button onClick={onClose} className="p-1 text-slate-400 dark:text-slate-500"><ChevronLeft size={28} /></button>
        <div className="flex flex-col items-center">
          <div className="flex items-center gap-2">
            <span className="text-[19px] font-black text-slate-800 dark:text-white">#{os.id}</span>
            <span className="text-white text-[10px] font-black px-3 py-1 rounded-full uppercase bg-amber-500">{os.status}</span>
          </div>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight mt-0.5">
            {os.brand} {os.model} · {os.customer}
          </p>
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

      <div className="flex-1 overflow-y-auto p-5 space-y-6 pb-32">
        {activeTab === 'aparelho' && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-[#1e293b] rounded-[28px] p-6 border dark:border-slate-800 shadow-sm relative">
               <button onClick={() => setIsEditingDevice(!isEditingDevice)} className="absolute top-6 right-6 text-[#3b82f6]">
                {isEditingDevice ? <Check size={22} /> : <Pencil size={22} />}
              </button>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-blue-50 dark:bg-blue-900/20 rounded-xl flex items-center justify-center text-blue-500">
                  <Smartphone size={20} />
                </div>
                <span className="font-bold text-slate-700 dark:text-white">Dispositivo</span>
              </div>
              
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-1">TIPO</p>
                  <p className="font-bold text-slate-800 dark:text-white">Celular</p>
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-1">MARCA</p>
                  {isEditingDevice ? (
                    <input value={editedBrand} onChange={e => setEditedBrand(e.target.value)} className="w-full bg-slate-50 dark:bg-[#0f172a] p-2 rounded-lg text-slate-800 dark:text-white font-bold" />
                  ) : (
                    <p className="font-bold text-slate-800 dark:text-white">{editedBrand}</p>
                  )}
                </div>
                <div className="col-span-2">
                  <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-1">MODELO</p>
                  {isEditingDevice ? (
                    <input value={editedModel} onChange={e => setEditedModel(e.target.value)} className="w-full bg-slate-50 dark:bg-[#0f172a] p-2 rounded-lg text-slate-800 dark:text-white font-bold" />
                  ) : (
                    <p className="text-xl font-bold text-slate-800 dark:text-white leading-none">{editedModel}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Pattern Lock UI Section */}
            <div className="bg-white dark:bg-[#1e293b] rounded-[28px] p-6 border dark:border-slate-800 shadow-sm">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-10 h-10 bg-blue-50 dark:bg-blue-900/20 rounded-xl flex items-center justify-center text-blue-500">
                  <Lock size={20} />
                </div>
                <span className="font-bold text-slate-700 dark:text-white">Bloqueio do Aparelho</span>
              </div>

              <div className="flex p-1 bg-slate-50 dark:bg-[#0f172a] rounded-2xl mb-8">
                <button 
                  onClick={() => setLockTab('text')}
                  className={`flex-1 py-3 rounded-xl text-[10px] font-black tracking-widest uppercase transition-all flex items-center justify-center gap-2 ${lockTab === 'text' ? 'bg-white dark:bg-[#1e293b] shadow-sm text-blue-500' : 'text-slate-400'}`}
                >
                  <MessageSquare size={14} /> TEXTO
                </button>
                <button 
                  onClick={() => setLockTab('pattern')}
                  className={`flex-1 py-3 rounded-xl text-[10px] font-black tracking-widest uppercase transition-all flex items-center justify-center gap-2 ${lockTab === 'pattern' ? 'bg-[#3b82f6] text-white shadow-lg' : 'text-slate-400'}`}
                >
                  <QrCode size={14} /> DESENHO
                </button>
              </div>

              {lockTab === 'pattern' ? (
                <div className="flex flex-col items-center py-4">
                  <div className="relative w-64 h-64 bg-slate-50/50 dark:bg-[#0f172a]/50 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800 p-4">
                    <svg className="absolute inset-0 w-full h-full pointer-events-none overflow-visible">
                      {pattern.map((point, i) => {
                        if (i === 0) return null;
                        const prev = getCoords(pattern[i - 1]);
                        const curr = getCoords(point);
                        return (
                          <line 
                            key={i} 
                            x1={`${prev.x}%`} y1={`${prev.y}%`} 
                            x2={`${curr.x}%`} y2={`${curr.y}%`} 
                            stroke="#3b82f6" strokeWidth="6" strokeLinecap="round" strokeOpacity="0.8"
                            className="drop-shadow-[0_0_8px_rgba(59,130,246,0.5)]"
                          />
                        );
                      })}
                    </svg>
                    <div className="grid grid-cols-3 grid-rows-3 w-full h-full gap-4 relative z-10">
                      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((idx) => {
                        const isSelected = pattern.includes(idx);
                        const order = pattern.indexOf(idx) + 1;
                        return (
                          <button
                            key={idx}
                            onClick={() => togglePoint(idx)}
                            className={`relative rounded-full border-4 transition-all flex items-center justify-center ${
                              isSelected 
                                ? 'bg-[#3b82f6] border-blue-400 scale-110 shadow-[0_0_15px_rgba(59,130,246,0.5)]' 
                                : 'bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-700'
                            }`}
                          >
                            <div className={`w-3 h-3 rounded-full ${isSelected ? 'bg-white' : 'bg-slate-200 dark:bg-slate-600'}`} />
                            {isSelected && (
                              <span className="absolute -top-2 -right-2 bg-blue-600 text-white text-[9px] font-black w-5 h-5 rounded-full flex items-center justify-center border-2 border-white dark:border-[#1e293b]">
                                {order}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <button onClick={() => setPattern([])} className="mt-8 px-6 py-2.5 bg-red-50 text-red-500 rounded-full text-[11px] font-black uppercase tracking-widest hover:bg-red-100 transition-colors">
                    LIMPAR DESENHO
                  </button>
                </div>
              ) : (
                <div className="py-4">
                  <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-2">SENHA OU PIN</p>
                  <div className="relative">
                    <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input 
                      type="text" 
                      value={lockPassword}
                      onChange={e => setLockPassword(e.target.value)}
                      placeholder="Insira a senha do aparelho"
                      className="w-full bg-slate-50 dark:bg-[#0f172a] border border-slate-100 dark:border-slate-800 p-4 pl-12 rounded-2xl text-slate-800 dark:text-white font-bold"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'fotos' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              {photos.map((photo, i) => (
                <div key={i} className="aspect-square bg-slate-100 dark:bg-[#1e293b] rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 group relative">
                  <img src={photo} className="w-full h-full object-cover" alt={`Reparo ${i}`} />
                  <button 
                    onClick={() => setPhotos(photos.filter((_, idx) => idx !== i))}
                    className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-xl opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
              <button 
                onClick={handleTakePhoto}
                className="aspect-square bg-slate-50 dark:bg-blue-900/10 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl flex flex-col items-center justify-center gap-2 text-slate-400 active:bg-blue-50 transition-colors"
              >
                <Plus size={32} />
                <span className="text-[10px] font-black uppercase">ADICIONAR</span>
              </button>
            </div>

            <button className="w-full py-4 bg-slate-50 dark:bg-[#1e293b] rounded-2xl border border-slate-200 dark:border-slate-800 text-[11px] font-bold text-slate-400 flex items-center justify-center gap-2">
              <QrCode size={18} /> Adicionar fotos via QR Code
            </button>

            <button 
              onClick={handleTakePhoto}
              className="w-full py-5 bg-[#3b82f6] text-white rounded-[24px] font-black text-[13px] uppercase flex items-center justify-center gap-3 shadow-xl shadow-blue-500/30 active:scale-95 transition-all"
            >
              <Camera size={22} /> Tirar Foto
            </button>
          </div>
        )}

        {activeTab === 'checklist' && (
          <div className="space-y-4 pb-10">
            {checklist.map((item) => (
              <div key={item.id} className="space-y-3">
                <button 
                  onClick={() => toggleChecklist(item.id)} 
                  className={`w-full flex items-center justify-between p-5 rounded-[22px] border transition-all ${
                    item.checked 
                      ? 'bg-green-50 border-green-100 dark:bg-green-900/10 dark:border-green-900/30' 
                      : 'bg-white dark:bg-[#1e293b] border-slate-100 dark:border-slate-800'
                  }`}
                >
                  <span className={`text-[15px] font-bold ${item.checked ? 'text-green-700 dark:text-green-400' : 'text-slate-500'}`}>
                    {item.label}
                  </span>
                  <div className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all ${
                    item.checked ? 'bg-blue-600 border-blue-600' : 'border-slate-200 dark:border-slate-700'
                  }`}>
                    {item.checked && <Check size={18} className="text-white" strokeWidth={3} />}
                  </div>
                </button>

                {/* Comentário obrigatório se desmarcado */}
                {!item.checked && (
                  <div className="animate-in slide-in-from-top-2 fade-in duration-300">
                     <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 ml-4">Motivo (obrigatório)</p>
                     <textarea 
                        value={item.comment || ''}
                        onChange={e => updateChecklistComment(item.id, e.target.value)}
                        placeholder="Descreva por que este teste falhou..."
                        className="w-full bg-slate-50 dark:bg-[#0f172a] border border-slate-100 dark:border-slate-800 p-4 rounded-2xl text-[13px] text-slate-700 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                     />
                  </div>
                )}
              </div>
            ))}

            {checklist.some(i => !i.checked) && (
              <div className="bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/30 p-4 rounded-2xl flex items-center gap-3 text-red-500 text-[11px] font-bold">
                <AlertTriangle size={18} />
                <span>Itens não marcados precisam de comentário</span>
              </div>
            )}

            <div className="pt-8 flex flex-col gap-4">
               <button 
                onClick={() => handleUpdateStatus(OSStatus.FINALIZADO)} 
                className="w-full py-5 bg-emerald-500 text-white rounded-[24px] font-black text-[13px] uppercase flex items-center justify-center gap-3 shadow-xl shadow-emerald-500/20 active:scale-95 transition-all"
               >
                  <Save size={20} /> {isSaving ? 'Salvando...' : 'Salvar Progresso'}
               </button>
               <button 
                onClick={() => handleUpdateStatus(OSStatus.CONCLUIDO)} 
                className="w-full py-5 bg-[#3b82f6] text-white rounded-[24px] font-black text-[13px] uppercase flex items-center justify-center gap-3 shadow-xl shadow-blue-500/20 active:scale-95 transition-all"
               >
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
