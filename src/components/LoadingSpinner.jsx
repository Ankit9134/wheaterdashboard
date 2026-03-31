import React from 'react';
import { CloudSun } from 'lucide-react';

const LoadingSpinner = ({ message = 'Loading weather data...' }) => {
  return (
    <div className="flex flex-col items-center justify-center py-30 px-6">

      <div className="relative w-24 h-24 mb-6">
        <div className="absolute inset-0 rounded-full border-4 border-indigo-100" />
        <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-indigo-500 border-r-purple-500 animate-spin" />

        <div className="absolute inset-3 rounded-full border-4 border-transparent border-t-purple-400 border-r-pink-400 animate-spin" style={{ animationDuration: '0.8s', animationDirection: 'reverse' }} />

        <div className="absolute inset-0 flex items-center justify-center">
          <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full p-2.5 shadow-lg">
            <CloudSun size={30} color="#ffd700" />
          </div>
        </div>
      </div>
      <div className="flex gap-1.5 mb-4">
        {[0, 1, 2].map(i => (
          <div
            key={i}
            className="w-2 h-2 rounded-full bg-indigo-400 animate-bounce"
            style={{ animationDelay: `${i * 0.15}s` }}
          />
        ))}
      </div>

      <p className="text-gray-500 text-sm font-medium tracking-wide">{message}</p>
    </div>
  );
};

export default LoadingSpinner;
