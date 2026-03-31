import React, { useState, useEffect } from 'react';
import { fetchHistoricalData, fetchHistoricalAirQuality } from '../services/weatherService';
import HistoricalCharts from './HistoricalCharts';
import LoadingSpinner from './LoadingSpinner';
import { getMaxHistoricalDate, isValidDateRange } from '../utils/helpers';
import { CalendarDays, AlertTriangle, Info } from 'lucide-react';

const getMaxEndDate = () => {
  const d = new Date();
  d.setMonth(d.getMonth() - 0);
  return d.toISOString().split('T')[0];
};

const HistoricalWeather = ({ coordinates, unitTemp }) => {
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setFullYear(d.getFullYear() - 2);
    return d.toISOString().split('T')[0];
  });
  const [endDate, setEndDate] = useState(getMaxEndDate);
  const [historicalData, setHistoricalData] = useState(null);
  const [airQualityData, setAirQualityData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [rangeError, setRangeError] = useState(null);

  useEffect(() => {
    validateAndFetch();
  }, [coordinates, startDate, endDate]);

  const validateAndFetch = () => {
    if (!coordinates || !startDate || !endDate) return;

    // Check start < end
    if (startDate >= endDate) {
      setRangeError('Start date must be before end date.');
      return;
    }

    // Check max 2 year range
    if (!isValidDateRange(startDate, endDate)) {
      setRangeError('Date range cannot exceed 2 years. Please adjust your selection.');
      return;
    }

    setRangeError(null);
    fetchData();
  };

  const fetchData = async () => {
    if (!coordinates) return;
    setLoading(true);
    setError(null);
    const { latitude, longitude } = coordinates;
    try {
      const startTime = performance.now();
      const [data, aqData] = await Promise.all([
        fetchHistoricalData(latitude, longitude, startDate, endDate),
        fetchHistoricalAirQuality(latitude, longitude, startDate, endDate)
      ]);
      setHistoricalData(data);
      setAirQualityData(aqData);
      console.log(`Historical data loaded in ${(performance.now() - startTime).toFixed(2)}ms`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleStartDateChange = (date) => {
    if (date >= getMaxHistoricalDate()) setStartDate(date);
  };

  const handleEndDateChange = (date) => {
    if (date <= getMaxEndDate()) setEndDate(date);
  };

  // Compute diff in days for display
  const diffDays = Math.round((new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24));
  const diffMonths = (diffDays / 30).toFixed(1);

  if (loading) return <LoadingSpinner message="Loading historical data..." />;
  if (error) return (
    <div className="flex items-center gap-2 bg-red-100 text-red-700 border-l-4 border-red-500 rounded-xl px-4 py-3 mb-6">
      <AlertTriangle size={20} color="#c33" /> Error: {error}
    </div>
  );

  return (
    <div>
      <div className="bg-white rounded-3xl mb-6 shadow-md overflow-hidden">
        <div className="bg-gradient-to-r from-purple-500 to-indigo-500 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-white">
            <CalendarDays size={20} color="#fff" />
            <h2 className="text-base font-bold">Historical Data</h2>
          </div>
          <span className="flex items-center gap-1 text-xs bg-white/20 text-white px-3 py-1 rounded-full font-medium">
            <Info size={12} /> Max 2 Years
          </span>
        </div>

        <div className="p-6">
          
          <div className="flex flex-wrap gap-4 items-end justify-center">
            
            <div className="flex flex-col gap-1.5 flex-1 min-w-[160px]">
              <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                <CalendarDays size={13} color="#8b5cf6" /> From
              </label>
              <input
                type="date"
                value={startDate}
                min={getMaxHistoricalDate()}
                max={endDate}
                onChange={(e) => handleStartDateChange(e.target.value)}
                className="px-4 py-3 border-2 border-purple-100 bg-purple-50 rounded-2xl text-sm font-semibold text-gray-700 focus:outline-none focus:border-purple-400 transition-colors cursor-pointer"
              />
            </div>

            
            <div className="flex items-center pb-1 gap-1">
              <div className="w-8 h-0.5 bg-gradient-to-r from-purple-300 to-indigo-300 rounded-full" />
              <div className="w-2 h-2 rounded-full bg-indigo-400" />
              <div className="w-8 h-0.5 bg-gradient-to-r from-indigo-300 to-purple-300 rounded-full" />
            </div>

            
            <div className="flex flex-col gap-1.5 flex-1 min-w-[160px]">
              <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                <CalendarDays size={13} color="#6366f1" /> To
              </label>
              <input
                type="date"
                value={endDate}
                min={startDate}
                max={getMaxEndDate()}
                onChange={(e) => handleEndDateChange(e.target.value)}
                className="px-4 py-3 border-2 border-indigo-100 bg-indigo-50 rounded-2xl text-sm font-semibold text-gray-700 focus:outline-none focus:border-indigo-400 transition-colors cursor-pointer"
              />
            </div>
            {/* {!rangeError && diffDays > 0 && (
              <div className="flex flex-col items-center gap-1 pb-1">
                <span className="text-xs text-gray-400 uppercase tracking-wider">Range</span>
                <div className="bg-gradient-to-r from-purple-500 to-indigo-500 text-white font-bold text-sm px-5 py-3 rounded-2xl shadow-sm">
                  {diffDays}d / {diffMonths}mo
                </div>
              </div>
            )} */}
          </div>

          {/* Range Error */}
          {rangeError && (
            <div className="flex items-center gap-2 mt-4 bg-amber-50 text-amber-700 border border-amber-200 rounded-2xl px-4 py-3 text-sm">
              <AlertTriangle size={16} color="#d97706" /> {rangeError}
            </div>
          )}

          {/* Info Grid */}
          {!rangeError && (
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="bg-gray-50 rounded-2xl px-4 py-2.5 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-purple-400 shrink-0" />
                <div>
                  <p className="text-xs text-gray-400">Earliest</p>
                  <p className="text-xs font-semibold text-gray-600">{new Date(getMaxHistoricalDate()).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                </div>
              </div>
              <div className="bg-gray-50 rounded-2xl px-4 py-2.5 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-indigo-400 shrink-0" />
                <div>
                  <p className="text-xs text-gray-400">Latest Available</p>
                  <p className="text-xs font-semibold text-gray-600">{new Date(getMaxEndDate()).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Charts */}
      {!rangeError && historicalData?.daily && (
        <HistoricalCharts
          historicalData={historicalData}
          airQualityData={airQualityData}
          startDate={startDate}
          endDate={endDate}
          unitTemp={unitTemp}
        />
      )}
    </div>
  );
};

export default HistoricalWeather;
