import React from 'react';
import { NavLink } from 'react-router-dom';
import { MENU_ITEMS, APP_NAME } from '../constants';
import { Factory } from 'lucide-react';

export const Sidebar: React.FC = () => {
  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-industrial-900 border-r border-industrial-700 flex flex-col z-20">
      <div className="h-20 flex items-center px-6 border-b border-industrial-700 bg-industrial-800">
        <Factory className="w-8 h-8 text-industrial-accent mr-3" />
        <div>
          <h1 className="text-sm font-bold text-white tracking-wider">PREMAZON</h1>
          <p className="text-xs text-industrial-accent">Central Concreto</p>
        </div>
      </div>

      <nav className="flex-1 py-6 px-3 space-y-1">
        {MENU_ITEMS.map((item) => (
          <NavLink
            key={item.id}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center px-4 py-3 text-sm font-medium rounded-md transition-colors ${
                isActive
                  ? 'bg-industrial-accent/10 text-industrial-accent border-l-4 border-industrial-accent'
                  : 'text-slate-400 hover:bg-industrial-800 hover:text-white'
              }`
            }
          >
            <item.icon className="w-5 h-5 mr-3" />
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-industrial-700">
        <div className="bg-industrial-800 rounded p-3">
          <p className="text-xs text-slate-400 mb-1">Status PLC</p>
          <div className="flex items-center">
            <span className="w-2 h-2 rounded-full bg-industrial-success animate-pulse mr-2"></span>
            <span className="text-xs font-mono text-industrial-success">ONLINE</span>
            <span className="ml-auto text-xs text-slate-500">IP:192.168.1.5</span>
          </div>
        </div>
      </div>
    </aside>
  );
};
