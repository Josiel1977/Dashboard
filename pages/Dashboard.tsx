import React, { useEffect, useState } from 'react';
import { plcEngine } from '../services/plcEngine';
import { PLCState } from '../types';
import { SECTORS } from '../constants';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, LabelList 
} from 'recharts';
import { Activity, Droplet, Layers, Truck, Scale } from 'lucide-react';

const Dashboard: React.FC = () => {
  const [data, setData] = useState<PLCState | null>(null);

  useEffect(() => {
    return plcEngine.subscribe(setData);
  }, []);

  if (!data) return <div>Carregando...</div>;

  const activeSectorKey = data.m30_Structure ? 'Structure'
    : data.m31_Post ? 'Post'
    : data.m32_Panel ? 'Panel'
    : data.m33_Slab ? 'Slab'
    : data.m34_Others ? 'Others'
    : null;

  const chartData = [
    { name: 'Estrutura', vol: data.d382_VolStructure, key: 'Structure' },
    { name: 'Poste', vol: data.d384_VolPost, key: 'Post' },
    { name: 'Painel', vol: data.d386_VolPanel, key: 'Panel' },
    { name: 'Laje', vol: data.d392_VolSlab, key: 'Slab' },
    { name: 'Outros', vol: data.d394_VolOthers, key: 'Others' },
  ];

  const StatCard = ({ title, value, unit, icon: Icon, active = false, color = "text-slate-100" }: any) => (
    <div className={`bg-industrial-800 p-6 rounded-lg border ${active ? 'border-industrial-accent shadow-[0_0_15px_rgba(14,165,233,0.3)]' : 'border-industrial-700'}`}>
      <div className="flex justify-between items-start mb-4">
        <div>
          <p className="text-slate-400 text-sm font-medium uppercase tracking-wider">{title}</p>
          <h3 className={`text-2xl font-mono font-bold mt-1 ${color}`}>
            {typeof value === 'number' ? value.toFixed(2) : value} 
            <span className="text-sm ml-1 text-slate-500">{unit}</span>
          </h3>
        </div>
        <div className={`p-2 rounded bg-industrial-900 ${active ? 'text-industrial-accent' : 'text-slate-500'}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
      {active && <div className="text-xs text-industrial-accent font-medium animate-pulse">● PRODUZINDO AGORA</div>}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-white">Dashboard Geral</h2>
          <p className="text-slate-400 mt-1">Visão geral da produção e setores ativos</p>
        </div>
        <button 
          onClick={() => plcEngine.triggerCycle()}
          className="bg-industrial-accent hover:bg-sky-400 text-white px-4 py-2 rounded font-medium transition shadow-lg shadow-sky-900/50 flex items-center"
        >
          <Activity className="w-4 h-4 mr-2" />
          Simular Ciclo (M35)
        </button>
      </div>

      {/* Top Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Volume Total (D460)" 
          value={data.d460_TotalVol} 
          unit="m³" 
          icon={Layers} 
          color="text-industrial-success"
        />
        <StatCard 
          title="Ciclo Atual (D330)" 
          value={data.d330_CycleVol} 
          unit="m³" 
          icon={Activity} 
        />
        <StatCard 
          title="Status Leitura (M35)" 
          value={data.m35_ReadTrigger ? "ON" : "OFF"} 
          unit="" 
          icon={Activity}
          active={data.m35_ReadTrigger}
        />
        <StatCard 
          title="Setor Ativo" 
          value={activeSectorKey ? SECTORS.find(s => s.key === activeSectorKey)?.label : "Nenhum"} 
          unit="" 
          icon={Truck}
          active={!!activeSectorKey}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart */}
        <div className="lg:col-span-2 bg-industrial-800 rounded-lg border border-industrial-700 p-6">
          <h3 className="text-lg font-bold text-white mb-6">Volume Produzido por Setor</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="name" stroke="#ffffff" tick={{ fill: '#ffffff', fontSize: 12 }} />
                <YAxis stroke="#ffffff" tick={{ fill: '#ffffff', fontSize: 12 }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '0.5rem', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.5)' }}
                  itemStyle={{ color: '#4ade80', fontWeight: 'bold' }} // Verde brilhante para o valor
                  labelStyle={{ color: '#e2e8f0', marginBottom: '0.25rem' }} // Cor do título (Setor)
                  cursor={{ fill: 'rgba(255, 255, 255, 0.05)' }}
                />
                <Bar dataKey="vol" radius={[4, 4, 0, 0]}>
                  <LabelList 
                    dataKey="vol" 
                    position="top" 
                    fill="#ffffff" 
                    formatter={(val: number) => val.toFixed(2)} 
                    style={{ fontWeight: 'bold', fontSize: '12px' }}
                  />
                  {chartData.map((entry, index) => {
                     const isCurrent = entry.key === activeSectorKey;
                     return (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={SECTORS.find(s => s.label === entry.name)?.color} 
                        stroke={isCurrent ? '#fff' : 'none'}
                        strokeWidth={isCurrent ? 2 : 0}
                        opacity={isCurrent || !activeSectorKey ? 1 : 0.6}
                      />
                     );
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Live Recipe */}
        <div className="bg-industrial-800 rounded-lg border border-industrial-700 p-6 flex flex-col">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center">
            <Scale className="w-5 h-5 mr-2 text-industrial-accent" />
            Receita em Tempo Real
          </h3>
          <div className="flex-1 space-y-4 font-mono text-sm">
            {[
              { label: 'Pedrisco (D332)', val: data.d332_Stone1, max: 500, unit: 'kg' },
              { label: 'Seixo Médio (D334)', val: data.d334_Stone2, max: 400, unit: 'kg' },
              { label: 'Seixo Fino (D336)', val: data.d336_Stone3, max: 300, unit: 'kg' },
              { label: 'Areia Natural (D338)', val: data.d338_Sand, max: 1000, unit: 'kg' },
              { label: 'Cimento (D340)', val: data.d340_Cement, max: 500, unit: 'kg', hl: true },
              { label: 'Água (D344)', val: data.d344_Water, max: 250, unit: 'L', hl: true },
              { label: 'Aditivo-1 (D346)', val: data.d346_Admixture1, max: 5, unit: 'L' },
              { label: 'Aditivo-2 (D348)', val: data.d348_Admixture2, max: 5, unit: 'L' },
            ].map((item) => (
              <div key={item.label}>
                <div className="flex justify-between mb-1">
                  <span className={item.hl ? 'text-white font-bold' : 'text-slate-400'}>{item.label}</span>
                  <span className="text-white">{item.val.toFixed(2)} {item.unit}</span>
                </div>
                <div className="w-full bg-industrial-900 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full transition-all duration-300 ${item.hl ? 'bg-industrial-accent' : 'bg-slate-600'}`}
                    style={{ width: `${Math.min(100, (item.val / item.max) * 100)}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      {/* Active Sector Controls (Simulation) */}
      <div className="p-4 border border-dashed border-slate-700 rounded-lg">
        <p className="text-xs text-slate-500 mb-2 uppercase font-bold">Controle Manual de Setor (Simulação M30-M34)</p>
        <div className="flex flex-wrap gap-2">
           {SECTORS.map((sec) => (
             <button
               key={sec.key}
               onClick={() => plcEngine.setActiveSector(sec.coil.toLowerCase() as any)}
               className={`px-3 py-1 text-xs rounded border transition ${
                 activeSectorKey === sec.key
                  ? 'bg-industrial-accent border-transparent text-white'
                  : 'bg-transparent border-slate-600 text-slate-400 hover:border-slate-400'
               }`}
             >
               {sec.coil}: {sec.label}
             </button>
           ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;