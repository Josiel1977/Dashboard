import { ChartColumn, LayoutDashboard, Database, ClipboardList } from 'lucide-react';

export const APP_NAME = "PREMAZON MONITOR PRO";
// Configuração da API Backend (Python)
// Em produção, aponte para o IP do computador onde o Python está rodando.
export const API_BASE_URL = "http://localhost:5000"; 
export const POLLING_INTERVAL_MS = 1000; // Atualiza a cada 1 segundo

export const MENU_ITEMS = [
  { id: 'dashboard', label: 'Dashboard Geral', icon: LayoutDashboard, path: '/' },
  { id: 'production', label: 'Relatório de Produção', icon: ClipboardList, path: '/production' },
  { id: 'stock', label: 'Estoque & Consumo', icon: Database, path: '/stock' },
];

export const SECTORS = [
  { key: 'Structure', label: 'Estrutura', color: '#3b82f6', coil: 'M30' },
  { key: 'Post', label: 'Poste', color: '#10b981', coil: 'M31' },
  { key: 'Panel', label: 'Painel', color: '#f59e0b', coil: 'M32' },
  { key: 'Slab', label: 'Laje', color: '#8b5cf6', coil: 'M33' },
  { key: 'Others', label: 'Outros', color: '#ef4444', coil: 'M34' },
];