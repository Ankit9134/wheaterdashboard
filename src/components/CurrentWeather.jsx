import React, { useState, useEffect } from 'react';
import { fetchCurrentWeather, fetchAirQuality } from '../services/weatherService';
import WeatherStats from './WeatherStats';
import LoadingSpinner from './LoadingSpinner';
import { AlertTriangle, Clock } from 'lucide-react';

const CurrentWeather = ({ coordinates, unitTemp }) => {
  const [currentData, setCurrentData]= useState(null);
  const [airQuality, setAirQuality] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]= useState(null);
  const [now, setNow]  = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => { if (coordinates) fetchAllData(); }, [coordinates]);

  const fetchAllData = async () => {
    if (!coordinates) return;
    setLoading(true);
    setError(null);
    const { latitude, longitude } = coordinates;
    try {
      const [weather, air] = await Promise.all([
        fetchCurrentWeather(latitude, longitude),
        fetchAirQuality(latitude, longitude),
      ]);
      setCurrentData(weather);
      setAirQuality(air.current);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const dayName = now.toLocaleDateString('en-US', { weekday: 'short' });
  const dateStr = now.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: '2-digit' });
  const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });

  if (loading) return <LoadingSpinner message="Fetching weather data..." />;
  if (error) return (
    <div className="flex items-center gap-2 bg-red-100 text-red-700 border-l-4 border-red-500 rounded-xl px-4 py-3 mb-6">
      <AlertTriangle size={20} color="#c33" /> Error: {error}
    </div>
  );
  if (!currentData) return <LoadingSpinner />;

  return (
    <div>
      <div className="bg-white rounded-3xl px-6 py-4 mb-5 shadow-md flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl px-5 py-3 text-white shadow">
          <div className="text-sm font-semibold uppercase tracking-widest opacity-80">{dayName}</div>
          <div className="text-sm font-bold">{dateStr}</div>
          <div className="flex items-center gap-1.5 text-sm font-bold">
            <Clock size={14} /> {timeStr}
          </div>
        </div>
      </div>

      <WeatherStats
        daily={currentData.daily}
        current={currentData.current}
        airQuality={airQuality}
        unitTemp={unitTemp}
      />
    </div>
  );
};

export default CurrentWeather;
