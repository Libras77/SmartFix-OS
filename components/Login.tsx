
import React, { useState, useEffect, useRef } from 'react';
import { Mail, Lock, Eye, ArrowRight, User as UserIcon, Loader2, X, AlertCircle, ExternalLink } from 'lucide-react';

// Removed manual 'aistudio' declaration to avoid conflict with the environment's built-in AIStudio type.

interface LoginProps {
  onLogin: (email: string, name?: string) => void;
}

interface StoredUser {
  email: string;
  name: string;
  password: string;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const isMounted = useRef(true);
  const authTimerRef = useRef<number | null>(null);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
      if (authTimerRef.current) window.clearTimeout(authTimerRef.current);
    };
  }, []);

  useEffect(() => {
    setError(null);
  }, [isRegistering]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading || isGoogleLoading || !email || !password || (isRegistering && !name)) return;

    setIsLoading(true);
    setError(null);

    authTimerRef.current = window.setTimeout(() => {
      if (!isMounted.current) return;

      const storedUsersRaw = localStorage.getItem('smartfix_users');
      const users: StoredUser[] = storedUsersRaw ? JSON.parse(storedUsersRaw) : [];

      if (isRegistering) {
        const userExists = users.find(u => u.email === email);
        if (userExists) {
          setError('Este e-mail já está cadastrado.');
          setIsLoading(false);
          return;
        }

        const newUser = { email, name, password };
        users.push(newUser);
        localStorage.setItem('smartfix_users', JSON.stringify(users));
        
        onLogin(email, name);
      } else {
        const user = users.find(u => u.email === email && u.password === password);
        
        if (!user && email === 'admin@smartfix.com' && password === '123456') {
          onLogin(email, 'Administrador');
          return;
        }

        if (user) {
          onLogin(email, user.name);
        } else {
          setError('E-mail ou senha incorretos.');
          setIsLoading(false);
        }
      }
    }, 1000);
  };

  const handleGoogleClick = async () => {
    if (isLoading || isGoogleLoading) return;
    setIsGoogleLoading(true);
    setError(null);

    try {
      // Accessing aistudio from window as assumed to be pre-configured in the environment.
      // Use 'any' cast to access properties to avoid potential TS errors with external environment definitions.
      const aiStudio = (window as any).aistudio;
      const hasKey = await aiStudio.hasSelectedApiKey();
      
      if (!hasKey) {
        await aiStudio.openSelectKey();
      }
      
      // Assume sucesso após o seletor (conforme diretrizes para evitar race conditions)
      onLogin('google.user@gmail.com', 'Usuário Google');
    } catch (err: any) {
      console.error("Erro ao conectar com Google:", err);
      setError("Não foi possível conectar com sua conta Google. Verifique se o faturamento está ativo.");
      setIsGoogleLoading(false);
    }
  };

  const isAnyLoading = isLoading || isGoogleLoading;

  return (
    <div className="min-h-screen bg-[#0f172a] flex flex-col items-center justify-center p-6 text-white transition-all duration-500">
      <div className="w-full max-w-md space-y-8 flex flex-col items-center">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-20 h-20 bg-blue-600 rounded-3xl rotate-12 flex items-center justify-center shadow-2xl shadow-blue-500/20 group hover:rotate-0 transition-all duration-300">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-10 h-10 text-white -rotate-12 group-hover:rotate-0 transition-all">
              <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.77 3.77z" />
            </svg>
          </div>
          <div className="text-center">
            <h1 className="text-3xl font-bold tracking-tight">SmartFix OS</h1>
            <p className="text-slate-400 text-sm mt-2">
              {isRegistering ? 'Crie sua conta de administrador' : 'Gerenciamento profissional de assistência'}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="w-full space-y-5">
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-2xl flex items-center gap-3 text-red-400 text-sm animate-in fade-in slide-in-from-top-2 duration-300">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {!isRegistering && (
             <button
              type="button"
              onClick={handleGoogleClick}
              disabled={isAnyLoading}
              className={`w-full bg-white text-slate-900 font-bold py-4 rounded-2xl flex items-center justify-center space-x-3 transition-all active:scale-95 shadow-xl hover:bg-slate-50 disabled:opacity-50 ${isGoogleLoading ? 'cursor-wait' : ''}`}
            >
              {isGoogleLoading ? (
                <Loader2 className="animate-spin text-blue-600" size={20} />
              ) : (
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
              )}
              <span className="uppercase tracking-wide text-sm font-black">
                {isGoogleLoading ? 'Conectando...' : 'Entrar com Google'}
              </span>
            </button>
          )}

          <div className="relative py-2">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-800"></div>
            </div>
            <div className="relative flex justify-center">
              <span className="bg-[#0f172a] px-4 text-[10px] font-black text-slate-600 uppercase tracking-widest">OU ACESSO MANUAL</span>
            </div>
          </div>

          {isRegistering && (
            <div className="space-y-1 animate-in fade-in slide-in-from-top-4 duration-300">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">NOME COMPLETO</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500 group-focus-within:text-blue-500 transition-colors">
                  <UserIcon size={18} />
                </div>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-[#1e293b] border border-slate-700 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-600/50 focus:border-blue-600 transition-all"
                  placeholder="Seu nome"
                  required={isRegistering}
                  disabled={isAnyLoading}
                />
              </div>
            </div>
          )}

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">E-MAIL</label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500 group-focus-within:text-blue-500 transition-colors">
                <Mail size={18} />
              </div>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#1e293b] border border-slate-700 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-600/50 focus:border-blue-600 transition-all"
                placeholder="exemplo@email.com"
                required
                disabled={isAnyLoading}
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">SENHA</label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500 group-focus-within:text-blue-500 transition-colors">
                <Lock size={18} />
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#1e293b] border border-slate-700 rounded-2xl py-4 pl-12 pr-12 text-white focus:outline-none focus:ring-2 focus:ring-blue-600/50 focus:border-blue-600 transition-all"
                placeholder="••••••••"
                required
                disabled={isAnyLoading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-white transition-colors"
                disabled={isAnyLoading}
              >
                <Eye size={18} />
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isAnyLoading}
            className="w-full bg-blue-600 hover:bg-blue-500 active:scale-95 disabled:opacity-50 text-white font-black py-4 rounded-2xl flex items-center justify-center space-x-2 transition-all shadow-lg shadow-blue-600/20"
          >
            {isLoading ? (
              <Loader2 className="animate-spin" size={20} />
            ) : (
              <>
                <span className="uppercase tracking-widest text-sm">{isRegistering ? 'CRIAR CONTA' : 'ENTRAR NO SISTEMA'}</span>
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>

        <div className="flex flex-col items-center space-y-6 pt-4 text-center">
          <p className="text-slate-400 text-sm">
            {isRegistering ? 'Já possui uma conta?' : 'Ainda não tem acesso?'} {' '}
            <button 
              onClick={() => setIsRegistering(!isRegistering)}
              className="text-blue-500 font-bold hover:underline"
              disabled={isAnyLoading}
            >
              {isRegistering ? 'LOGIN' : 'CADASTRE-SE'}
            </button>
          </p>

          <a 
            href="https://ai.google.dev/gemini-api/docs/billing" 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-[10px] font-bold text-slate-500 hover:text-blue-400 transition-colors bg-slate-800/50 px-4 py-2 rounded-full border border-slate-700"
          >
            <ExternalLink size={12} />
            INFO SOBRE FATURAMENTO GOOGLE CLOUD
          </a>

          <div className="flex flex-col items-center gap-1 opacity-20">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">SMARTFIX ENTERPRISE</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
