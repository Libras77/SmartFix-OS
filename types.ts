
export enum OSStatus {
  EM_ABERTO = 'Em Aberto',
  EM_MANUTENCAO = 'Em Manutenção',
  FINALIZADO = 'Finalizado',
  CONCLUIDO = 'Concluído'
}

export interface ServiceOrder {
  id: string;
  model: string;
  brand: string;
  type: string;
  defect: string;
  status: OSStatus;
  customer: string;
  date: string;
  value?: string; // Valor do serviço (ex: "150.00")
  serial?: string;
  lockType?: 'text' | 'pattern';
  lockValue?: string;
  checklist?: {
    id: string;
    label: string;
    checked: boolean;
  }[];
}

export interface User {
  email: string;
  name: string;
}

export interface ServiceItem {
  id: string;
  name: string;
  description: string;
  priceRange: string;
  icon: string;
}
