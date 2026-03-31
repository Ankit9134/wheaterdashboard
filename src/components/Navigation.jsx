import React from 'react';
import { Cloud, BarChart2, Thermometer } from 'lucide-react';

const tabs = [
  { id: 'current',    label: 'Current',    icon: Cloud,     color: '#60a5fa' },
  { id: 'hourly',    label: 'Hourly',    icon: Cloud,     color: '#60a5fa' },
  { id: 'historical', label: 'Historical', icon: BarChart2, color: '#60a5fa' },
];

const Navigation = ({ activeTab, onTabChange, unitTemp, onUnitToggle }) => {
  return (
    <div className="flex lg:items-center md:flex-row lg:flex-row gap-1 flex-col">
      {tabs.map(({ id, label, icon: Icon, color }) => (
        <button
          key={id}
          onClick={() => onTabChange(id)}
          className="relative flex items-center gap-1 px-3 py-2 text-md font-semibold transition-all duration-200 cursor-pointer group"
          style={{ color: activeTab === id ? color : 'rgba(255,255,255,0.75)' }}
        >
          {/* <Icon size={15} /> */}
          {label}
          <span
            className="absolute bottom-0 left-0 h-0.5 rounded-full transition-all duration-300"
            style={{
              backgroundColor: color,
              width: activeTab === id ? '100%' : '0%',
            }}
          />
          <span
            className="absolute bottom-0 left-0 h-0.5 rounded-full transition-all duration-300 opacity-0 group-hover:opacity-100 group-hover:w-full"
            style={{ backgroundColor: color, width: '0%' }}
          />
        </button>
      ))}
      <button
        onClick={onUnitToggle}
        className="relative flex items-center gap-1 px-4 py-2 text-sm font-semibold transition-all duration-200 cursor-pointer group"
        style={{ color: '#fbbf24' }}
      >
        <Thermometer size={15} />
        °{unitTemp === 'C' ? 'F' : 'C'}
        <span
          className="absolute bottom-0 left-0 h-0.5 rounded-full bg-yellow-400 transition-all duration-300 w-0 group-hover:w-full"
        />
      </button>
    </div>
  );
};

export default Navigation;
