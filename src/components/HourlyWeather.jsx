import React, { useState, useEffect } from 'react';
import { fetchHourlyData, fetchHourlyAirQuality } from '../services/weatherService';
import HourlyCharts from './HourlyCharts';
import LoadingSpinner from './LoadingSpinner';
import { CalendarDays, AlertTriangle, Clock } from 'lucide-react';

const HourlyWeather = ({ coordinates, unitTemp }) => {
  const [hourlyAirQuality, setHourlyAirQuality] = useState(null);
  const [hourlyData, setHourlyData] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => { if (coordinates) fetchAllData(); }, [coordinates, selectedDate]);

    const fetchAllData = async () => {
      if (!coordinates) return;
      setLoading(true);
      setError(null);
      const { latitude, longitude } = coordinates;
      try {
        // const startTime = performance.now();
        const [hourly, hourlyAQ] = await Promise.all([
          fetchHourlyData(latitude, longitude, selectedDate),
          fetchHourlyAirQuality(latitude, longitude, selectedDate),
        ]);
        setHourlyData(hourly);
        setHourlyAirQuality(hourlyAQ);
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
    <div className="flex items-center justify-center gap-2 bg-red-100 text-red-700 border-l-4 border-red-500 rounded-xl px-4 py-3 mb-6">
      <AlertTriangle size={20} color="#c33" /> Error: {error}
    </div>
  );
  if (!hourlyData) return <LoadingSpinner />;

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
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 font-semibold text-gray-600 text-sm">
                  <CalendarDays size={18} color="#667eea" /> Select Date:
                </label>
                <input
                  type="date"
                  value={selectedDate}
                  max={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="px-4 py-2 border-2 border-gray-200 rounded-xl text-sm font-medium text-gray-700 focus:outline-none focus:border-indigo-500 transition-colors cursor-pointer"
                />
              </div>
            </div>
        {hourlyData && (
        <HourlyCharts
          hourlyData={hourlyData}
          airQualityData={hourlyAirQuality}
          unitTemp={unitTemp}
        />
      )}
    </div>
  );
};

export default HourlyWeather;
