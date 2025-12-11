import React, { useEffect, useState } from 'react';
import { plcEngine } from '../services/plcEngine';
import { PLCState } from '../types';
import { Package, Droplet, ArrowRight, AlertTriangle } from 'lucide-react';

const Stock: React.FC = () => {
  const [data, setData] = useState<PLCState | null>(null);
  
  // Slump Calculator State
  const [slumpTarget, setSlumpTarget] = useState(12);
  const [slumpActual, setSlumpActual] = useState(10);
  const [suggestion, setSuggestion] = useState("");

  useEffect(() => {
    return plcEngine.subscribe(setData);
  }, []);

  useEffect(() => {
    if (slumpActual < slumpTarget) {
      const diff = slumpTarget - slumpActual;
      // Rough heuristic: 2L water per cm slump difference (approx)
      setSuggestion(`Adicionar aprox. ${diff * 2} Litros de Água`);
    } else if (slumpActual > slumpTarget) {
      setSuggestion("Mistura muito fluida. Adicionar agregados ou reduzir água na próxima.");
    } else {
      setSuggestion("Slump OK.");
    }
  }, [slumpTarget, slumpActual]);

  if (!data) return <div>Carregando...</div>;

  const handleAddStock = (reg: string, current: number) => {
    const amount = prompt("Quantidade a adicionar ao estoque:");
    if (amount) {
      const val = parseFloat(amount);
      if (!isNaN(val)) {
        plcEngine.writeStock(reg, current + val);
      }
    }
  };

  const StockCard = ({ title, stockVal, consVal, regStock, regCons, unit, icon: Icon }: any) => (
    <div className="bg-industrial-800 rounded-lg border border-industrial-700 p-6">
      <div className="flex items-center mb-6">
        <div className="p-3 bg-industrial-900 rounded-lg text-industrial-accent mr-4">
          <Icon className="w-6 h-6" />
        </div>
        <h3 className="text-xl font-bold text-white">{title}</h3>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div>
          <p className="text-xs text-slate-400 uppercase font-bold mb-1">Estoque ({regStock})</p>
          <p className="text-2xl font-mono text-white">{stockVal.toFixed(0)} <span className="text-sm text-slate-500">{unit}</span></p>
          <button 
            onClick={() => handleAddStock(regStock.toLowerCase(), stockVal)}
            className="mt-2 text-xs text-industrial-accent hover:text-white underline"
          >
            + Adicionar
          </button>
        </div>
        <div className="text-right border-l border-industrial-700 pl-4">
          <p className="text-xs text-slate-400 uppercase font-bold mb-1">Consumido ({regCons})</p>
          <p className="text-2xl font-mono text-industrial-warning">{consVal.toFixed(0)} <span className="text-sm text-slate-500">{unit}</span></p>
        </div>
      </div>
      
      {/* Visual Bar */}
      <div className="mt-4 pt-4 border-t border-industrial-700">
        <div className="flex justify-between text-xs mb-1">
          <span>Nível Estimado</span>
          <span>{(stockVal / (stockVal + consVal + 1000) * 100).toFixed(0)}%</span>
        </div>
        <div className="w-full bg-industrial-900 h-2 rounded-full overflow-hidden">
          <div className="h-full bg-industrial-accent" style={{ width: `${(stockVal / (stockVal + consVal + 5000)) * 100}%` }}></div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-white">Gestão de Materiais</h2>
        <p className="text-slate-400 mt-1">Controle de estoque e consumo acumulado</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StockCard 
          title="Cimento" 
          stockVal={data.d350_StockCement} 
          consVal={data.d355_ConsCement} 
          regStock="D350" regCons="D355" unit="kg" 
          icon={Package} 
        />
        <StockCard 
          title="Aditivo 1" 
          stockVal={data.d360_StockAdmix1} 
          consVal={data.d365_ConsAdmix1} 
          regStock="D360" regCons="D365" unit="L" 
          icon={Droplet} 
        />
        <StockCard 
          title="Aditivo 2" 
          stockVal={data.d370_StockAdmix2} 
          consVal={data.d375_ConsAdmix2} 
          regStock="D370" regCons="D375" unit="L" 
          icon={Droplet} 
        />
      </div>

      {/* Slump Calculator */}
      <div className="mt-8 bg-gradient-to-r from-industrial-800 to-industrial-900 rounded-lg border border-industrial-700 p-6">
        <div className="flex items-center mb-6">
           <AlertTriangle className="text-industrial-warning mr-3" />
           <h3 className="text-xl font-bold text-white">Calculadora de Correção de Slump</h3>
        </div>
        
        <div className="flex flex-col md:flex-row gap-8 items-end">
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Slump Desejado (cm)</label>
            <input 
              type="number" 
              value={slumpTarget}
              onChange={(e) => setSlumpTarget(Number(e.target.value))}
              className="bg-industrial-900 border border-industrial-700 text-white rounded px-4 py-2 w-32 focus:border-industrial-accent outline-none"
            />
          </div>
          
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Slump Real (cm)</label>
            <input 
              type="number" 
              value={slumpActual}
              onChange={(e) => setSlumpActual(Number(e.target.value))}
              className="bg-industrial-900 border border-industrial-700 text-white rounded px-4 py-2 w-32 focus:border-industrial-accent outline-none"
            />
          </div>

          <div className="flex-1 pb-2">
            <div className="flex items-center text-industrial-accent mb-1">
              <span className="font-bold mr-2">Sugestão:</span>
            </div>
            <p className="text-lg text-white font-medium bg-industrial-900/50 p-3 rounded border border-industrial-700/50">
               {suggestion}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Stock;
