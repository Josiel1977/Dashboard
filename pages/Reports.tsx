import React, { useEffect, useState } from 'react';
import { plcEngine } from '../services/plcEngine';
import { ProductionRecord } from '../types';
import * as XLSX from 'xlsx';
import { Download, Printer, Trash2 } from 'lucide-react';

const Reports: React.FC = () => {
  const [history, setHistory] = useState<ProductionRecord[]>([]);

  useEffect(() => {
    return plcEngine.subscribeHistory(setHistory);
  }, []);

  const handleExport = () => {
    const ws = XLSX.utils.json_to_sheet(history);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Produção");
    XLSX.writeFile(wb, `Relatorio_Premazon_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleReset = () => {
    plcEngine.resetCounters();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white">Produção Real (Histórico)</h2>
          <p className="text-slate-400 mt-1">Registro completo de todas as bateladas e setores.</p>
        </div>
        <div className="flex gap-2">
           <button 
             onClick={handleReset}
             className="px-4 py-2 bg-industrial-800 text-industrial-danger border border-industrial-700 hover:bg-red-900/20 rounded flex items-center text-sm"
           >
             <Trash2 className="w-4 h-4 mr-2" /> Zerar Contadores
           </button>
           <button 
             onClick={handlePrint}
             className="px-4 py-2 bg-industrial-800 text-slate-200 hover:bg-industrial-700 rounded flex items-center text-sm"
           >
             <Printer className="w-4 h-4 mr-2" /> Imprimir
           </button>
           <button 
             onClick={handleExport}
             className="px-4 py-2 bg-industrial-success text-white hover:bg-green-600 rounded flex items-center text-sm font-medium shadow-lg shadow-green-900/20"
           >
             <Download className="w-4 h-4 mr-2" /> Exportar Excel
           </button>
        </div>
      </div>

      <div className="bg-industrial-800 rounded-lg border border-industrial-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-400">
            <thead className="bg-industrial-900 text-slate-200 uppercase font-medium">
              <tr>
                <th className="px-6 py-4">Data/Hora</th>
                <th className="px-6 py-4">Setor</th>
                <th className="px-6 py-4 text-right">Vol (m³)</th>
                <th className="px-6 py-4 text-right">Cimento</th>
                <th className="px-6 py-4 text-right">Areia</th>
                <th className="px-6 py-4 text-right">Brita 1</th>
                <th className="px-6 py-4 text-right">Água</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-industrial-700">
              {history.map((row) => (
                <tr key={row.id} className="hover:bg-industrial-700/50 transition">
                  <td className="px-6 py-4 font-mono">{new Date(row.timestamp).toLocaleString()}</td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-1 rounded-full text-xs font-bold bg-industrial-900 border border-industrial-700">
                      {row.sector}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right font-mono text-white">{row.volume.toFixed(2)}</td>
                  <td className="px-6 py-4 text-right font-mono">{row.cement} kg</td>
                  <td className="px-6 py-4 text-right font-mono">{row.sand} kg</td>
                  <td className="px-6 py-4 text-right font-mono">{row.stone1} kg</td>
                  <td className="px-6 py-4 text-right font-mono">{row.water} L</td>
                </tr>
              ))}
              {history.length === 0 && (
                 <tr>
                   <td colSpan={7} className="px-6 py-12 text-center text-slate-600">
                     Nenhum registro encontrado.
                   </td>
                 </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Reports;