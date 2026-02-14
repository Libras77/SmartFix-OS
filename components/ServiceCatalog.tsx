
import React, { useState } from 'react';
import { Search, Battery, Smartphone, MousePointer2, Droplets, Zap, ShieldCheck, Tag } from 'lucide-react';
import { ServiceItem } from '../types';

const SERVICES: ServiceItem[] = [
  {
    id: '1',
    name: 'Troca de Bateria',
    description: 'Substituição de baterias viciadas ou estufadas por componentes premium com garantia de 6 meses.',
    priceRange: 'R$ 150 - R$ 450',
    icon: 'Battery'
  },
  {
    id: '2',
    name: 'Reparo de Tela',
    description: 'Troca de vidro ou display completo (LCD/OLED). Opções de original e primeira linha disponíveis.',
    priceRange: 'R$ 200 - R$ 1.500',
    icon: 'Smartphone'
  },
  {
    id: '3',
    name: 'Conserto de Botões',
    description: 'Reparo ou substituição de botões físicos: Power, Volume, Home e Silencioso.',
    priceRange: 'R$ 80 - R$ 200',
    icon: 'MousePointer2'
  },
  {
    id: '4',
    name: 'Limpeza e Desoxidação',
    description: 'Procedimento químico avançado para aparelhos que tiveram contato com água ou umidade.',
    priceRange: 'R$ 100 - R$ 350',
    icon: 'Droplets'
  },
  {
    id: '5',
    name: 'Conector de Carga',
    description: 'Reparo no dock de carga para problemas de mau contato ou falha total no carregamento.',
    priceRange: 'R$ 120 - R$ 280',
    icon: 'Zap'
  },
  {
    id: '6',
    name: 'Diagnóstico Técnico',
    description: 'Análise completa de hardware e software para identificar falhas intermitentes.',
    priceRange: 'Grátis*',
    icon: 'ShieldCheck'
  }
];

const IconWrapper = ({ name }: { name: string }) => {
  const props = { size: 24, className: "text-blue-600" };
  switch (name) {
    case 'Battery': return <Battery {...props} />;
    case 'Smartphone': return <Smartphone {...props} />;
    case 'MousePointer2': return <MousePointer2 {...props} />;
    case 'Droplets': return <Droplets {...props} />;
    case 'Zap': return <Zap {...props} />;
    case 'ShieldCheck': return <ShieldCheck {...props} />;
    default: return <Tag {...props} />;
  }
};

const ServiceCatalog: React.FC = () => {
  const [search, setSearch] = useState('');

  const filteredServices = SERVICES.filter(s => 
    s.name.toLowerCase().includes(search.toLowerCase()) || 
    s.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Catálogo de Serviços</h2>
          <p className="text-slate-500 text-sm">Consulte preços base e descrições dos serviços oferecidos.</p>
        </div>
        <div className="relative group max-w-sm w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={18} />
          <input 
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar serviço..."
            className="w-full bg-white border border-gray-200 rounded-xl py-2.5 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredServices.map((service) => (
          <div key={service.id} className="bg-white border border-gray-200 rounded-2xl p-6 hover:border-blue-300 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col h-full group">
            <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center mb-4 group-hover:bg-blue-600 group-hover:text-white transition-colors duration-300">
              <div className="group-hover:text-white transition-colors">
                 <IconWrapper name={service.icon} />
              </div>
            </div>
            
            <h3 className="text-lg font-bold text-slate-800 mb-2">{service.name}</h3>
            <p className="text-sm text-slate-500 leading-relaxed mb-6 flex-1">
              {service.description}
            </p>
            
            <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Preço Estimado</span>
              <span className="text-sm font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-lg">
                {service.priceRange}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-blue-600 rounded-3xl p-8 text-white flex flex-col md:flex-row items-center gap-6 mt-8">
        <div className="bg-white/20 p-4 rounded-2xl">
          <ShieldCheck size={40} />
        </div>
        <div className="flex-1 text-center md:text-left">
          <h4 className="text-xl font-bold mb-1">Garantia SmartFix</h4>
          <p className="text-blue-100 text-sm">Todos os nossos serviços incluem garantia mínima de 90 dias e peças de alta qualidade testadas em laboratório.</p>
        </div>
        <button className="bg-white text-blue-600 px-6 py-3 rounded-xl font-bold hover:bg-blue-50 transition-all shadow-lg active:scale-95">
          Solicitar Orçamento
        </button>
      </div>
    </div>
  );
};

export default ServiceCatalog;
