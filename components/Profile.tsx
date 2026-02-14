
import React, { useState, useRef } from 'react';
import { ChevronLeft, ChevronRight, Pencil, Camera, History, Globe, Moon, Store, Check, X, Trash2 } from 'lucide-react';
import { Language, translations } from '../i18n';

interface ProfileProps {
  onBack: () => void;
  isDarkMode: boolean;
  setIsDarkMode: (val: boolean) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  storeName: string;
  setStoreName: (name: string) => void;
  profileImage: string | null;
  setProfileImage: (img: string | null) => void;
  onViewHistory: () => void;
}

const Profile: React.FC<ProfileProps> = ({ 
  onBack, 
  isDarkMode, 
  setIsDarkMode, 
  language, 
  setLanguage,
  storeName,
  setStoreName,
  profileImage,
  setProfileImage,
  onViewHistory
}) => {
  const t = translations[language];
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState(storeName);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const toggleLanguage = () => {
    setLanguage(language === 'PT' ? 'EN' : 'PT');
  };

  const handleEditName = () => {
    setTempName(storeName);
    setIsEditingName(true);
  };

  const saveName = () => {
    if (tempName.trim()) {
      setStoreName(tempName);
    }
    setIsEditingName(false);
  };

  const cancelEditName = () => {
    setIsEditingName(false);
  };

  const handleImageClick = () => {
    fileInputRef.current?.click();
  };

  const handleRemoveImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setProfileImage(null);
    localStorage.removeItem('profileImage');
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#fcfdfe] dark:bg-[#0f172a] font-sans antialiased transition-colors duration-300">
      {/* Hidden File Input */}
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        accept="image/*" 
        className="hidden" 
      />

      {/* Header */}
      <header className="px-6 py-6 flex items-center justify-between border-b border-slate-50 dark:border-slate-800 bg-white dark:bg-[#1e293b] transition-colors">
        <button onClick={onBack} className="w-10 h-10 bg-slate-50 dark:bg-slate-800 text-slate-400 dark:text-slate-500 rounded-xl flex items-center justify-center active:scale-90 transition-transform">
          <ChevronLeft size={24} />
        </button>
        <h2 className="text-[13px] font-black text-slate-800 dark:text-white tracking-widest uppercase text-center flex-1">{t.storeProfile}</h2>
        <div className="w-10" />
      </header>

      <div className="flex-1 overflow-y-auto px-6 py-10 space-y-12">
        {/* Identidade da Loja */}
        <div className="flex flex-col items-center text-center">
          <div className="relative group cursor-pointer" onClick={handleImageClick}>
            <div className="w-32 h-32 bg-[#3b82f6] rounded-[48px] flex items-center justify-center shadow-2xl shadow-blue-500/20 overflow-hidden border-4 border-white dark:border-[#1e293b]">
              {profileImage ? (
                <img src={profileImage} alt="Store Logo" className="w-full h-full object-cover" />
              ) : (
                <Store size={60} className="text-white" strokeWidth={1.5} />
              )}
            </div>
            
            <div className="absolute inset-0 bg-black/20 rounded-[48px] opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <Camera size={32} className="text-white" />
            </div>

            <button className="absolute bottom-1 right-1 w-10 h-10 bg-[#3b82f6] text-white rounded-2xl border-4 border-white dark:border-[#1e293b] flex items-center justify-center shadow-lg pointer-events-none">
              <Camera size={18} />
            </button>

            {profileImage && (
              <button 
                onClick={handleRemoveImage}
                className="absolute top-1 right-1 w-10 h-10 bg-red-500 text-white rounded-2xl border-4 border-white dark:border-[#1e293b] flex items-center justify-center shadow-lg active:scale-90 transition-all z-10"
                title="Remover foto"
              >
                <Trash2 size={18} />
              </button>
            )}
          </div>

          <div className="mt-6 flex flex-col items-center w-full max-w-xs">
            {isEditingName ? (
              <div className="flex items-center gap-2 w-full animate-in fade-in zoom-in-95 duration-200">
                <input
                  type="text"
                  autoFocus
                  value={tempName}
                  onChange={(e) => setTempName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && saveName()}
                  onBlur={saveName}
                  className="flex-1 text-[26px] font-bold text-slate-800 dark:text-white bg-slate-50 dark:bg-slate-800 border-b-2 border-blue-500 text-center outline-none py-1 rounded-t-lg"
                />
                <button onClick={saveName} className="p-2 text-green-500 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-full">
                  <Check size={20} />
                </button>
                <button onClick={cancelEditName} className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full">
                  <X size={20} />
                </button>
              </div>
            ) : (
              <div 
                className="group flex items-center gap-3 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 px-4 py-2 rounded-2xl transition-all"
                onClick={handleEditName}
              >
                <h3 className="text-[26px] font-bold text-slate-800 dark:text-white tracking-tight leading-none">{storeName}</h3>
                <Pencil size={18} className="text-slate-300 dark:text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            )}
            <p className="text-[11px] font-black text-slate-300 dark:text-slate-500 uppercase tracking-[0.2em] mt-2">{t.authorized}</p>
          </div>
        </div>

        {/* Numeração do Sistema */}
        <div className="space-y-4">
          <p className="text-[11px] font-black text-slate-300 dark:text-slate-500 uppercase tracking-[0.2em] ml-2">{t.systemNumbering}</p>
          <div className="bg-white dark:bg-[#1e293b] rounded-[32px] p-6 border border-slate-50 dark:border-slate-800 shadow-sm shadow-slate-100/50 dark:shadow-none flex items-center justify-between transition-colors">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-[#3b82f6] text-white rounded-[20px] flex items-center justify-center text-2xl font-black">#</div>
              <div>
                <p className="text-[10px] font-black text-slate-300 dark:text-slate-500 uppercase tracking-widest">{t.nextOs}</p>
                <p className="text-2xl font-black text-blue-600 leading-none mt-1">#1</p>
              </div>
            </div>
            <button className="w-12 h-12 bg-slate-800 dark:bg-slate-700 text-white rounded-2xl flex items-center justify-center shadow-xl shadow-slate-800/20 active:scale-90 transition-all">
              <Pencil size={22} />
            </button>
          </div>
        </div>

        {/* Preferências */}
        <div className="space-y-4">
          <p className="text-[11px] font-black text-slate-300 dark:text-slate-500 uppercase tracking-[0.2em] ml-2">{t.preferences}</p>
          <div className="bg-white dark:bg-[#1e293b] rounded-[40px] border border-slate-50 dark:border-slate-800 shadow-sm shadow-slate-100/50 dark:shadow-none overflow-hidden transition-colors">
            <button 
              onClick={onViewHistory}
              className="w-full flex items-center justify-between p-7 border-b border-slate-50 dark:border-slate-800 active:bg-slate-50 dark:active:bg-slate-800 transition-colors"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-50/50 dark:bg-blue-900/20 rounded-2xl flex items-center justify-center text-blue-500">
                  <History size={24} />
                </div>
                <span className="font-bold text-slate-700 dark:text-slate-200">{t.history}</span>
              </div>
              <div className="flex items-center gap-3">
                <ChevronRight size={20} className="text-slate-200 dark:text-slate-600" />
              </div>
            </button>

            <button 
              onClick={toggleLanguage}
              className="w-full flex items-center justify-between p-7 border-b border-slate-50 dark:border-slate-800 active:bg-slate-50 dark:active:bg-slate-800 transition-colors"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-50/50 dark:bg-blue-900/20 rounded-2xl flex items-center justify-center text-slate-400 dark:text-slate-500">
                  <Globe size={24} />
                </div>
                <span className="font-bold text-slate-700 dark:text-slate-200">{t.language}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="bg-slate-700 dark:bg-slate-800 text-white text-[10px] font-black px-3 py-1.5 rounded-lg border dark:border-slate-700 transition-all">
                  {language === 'PT' ? 'PORTUGUÊS' : 'ENGLISH'}
                </span>
                <ChevronRight size={20} className="text-slate-200 dark:text-slate-600" />
              </div>
            </button>

            <div className="w-full flex items-center justify-between p-7 transition-colors">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-50/50 dark:bg-blue-900/20 rounded-2xl flex items-center justify-center text-slate-400 dark:text-slate-500">
                  <Moon size={24} />
                </div>
                <span className="font-bold text-slate-700 dark:text-slate-200">{t.darkMode}</span>
              </div>
              <button 
                onClick={() => setIsDarkMode(!isDarkMode)}
                className={`w-14 h-8 rounded-full transition-all flex items-center px-1 ${isDarkMode ? 'bg-blue-600 shadow-inner' : 'bg-slate-200 dark:bg-slate-800'}`}
              >
                <div className={`w-6 h-6 bg-white rounded-full shadow-md transition-all duration-300 transform ${isDarkMode ? 'translate-x-6' : ''}`} />
              </button>
            </div>
          </div>
        </div>

        {/* Footer Text */}
        <div className="text-center pt-6 opacity-40">
          <p className="text-[10px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-[0.4em]">SMARTFIX OS V2.1.0</p>
        </div>
      </div>
    </div>
  );
};

export default Profile;
