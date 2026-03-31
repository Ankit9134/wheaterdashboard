import React, { useEffect, useRef } from 'react';
import { formatTime } from '../utils/helpers';
import { Thermometer, Sunrise, CloudRain, Wind, Factory, ZoomIn } from 'lucide-react';

let Chart;
let zoomPlugin;

const loadChartJS = async () => {
  if (!Chart) {
    const chartModule = await import('chart.js/auto');
    Chart = chartModule.default;
    try {
      const zoomModule = await import('chartjs-plugin-zoom');
      zoomPlugin = zoomModule.default;
      Chart.register(zoomPlugin);
    } catch (err) {
      console.warn('Zoom plugin not available:', err);
    }
  }
  return Chart;
};

const HistoricalCharts = ({ historicalData, airQualityData, startDate, endDate, unitTemp }) => {
  const chartRefs = useRef({});
  const chartsInitialized = useRef(false);

  useEffect(() => {
    if (historicalData?.daily && !chartsInitialized.current) {
      loadChartJS().then(() => { drawAllHistoricalCharts(); chartsInitialized.current = true; });
    }
    return () => {
      Object.values(chartRefs.current).forEach(c => { if (c?.destroy) c.destroy(); });
      chartRefs.current = {};
      chartsInitialized.current = false;
    };
  }, [historicalData, airQualityData, unitTemp]);

  const drawAllHistoricalCharts = () => {
    if (!Chart) return;
    const daily = historicalData.daily;
    if (!daily?.time) return;
    const dates = daily.time.map(t => new Date(t).toLocaleDateString());

    if (daily.temperature_2m_mean && daily.temperature_2m_max && daily.temperature_2m_min) {
      createHistoricalChart('hist-temp', dates, [
        { label: 'Mean Temp', data: daily.temperature_2m_mean, color: '#3b82f6', bg: 'rgba(59,130,246,0.1)' },
        { label: 'Max Temp',  data: daily.temperature_2m_max,  color: '#ef4444', bg: 'rgba(239,68,68,0.1)' },
        { label: 'Min Temp',  data: daily.temperature_2m_min,  color: '#10b981', bg: 'rgba(16,185,129,0.1)' },
      ], `°${unitTemp}`);
    }

    if (daily.sunrise && daily.sunset) {
      const sunriseTimes = daily.sunrise.map(t => formatTime(t, true));
      const sunsetTimes  = daily.sunset.map(t => formatTime(t, true));
      createHistoricalChart('hist-sun', dates, [
        { label: 'Sunrise (IST)', data: sunriseTimes.map((_, i) => i), color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', customLabels: sunriseTimes },
        { label: 'Sunset (IST)',  data: sunsetTimes.map((_, i) => i),  color: '#8b5cf6', bg: 'rgba(139,92,246,0.1)', customLabels: sunsetTimes },
      ], 'Time');
    }

    if (daily.precipitation_sum) {
      createHistoricalChart('hist-precip', dates, [
        { label: 'Total Precipitation', data: daily.precipitation_sum, color: '#0ea5e9', bg: 'rgba(14,165,233,0.1)' },
      ], 'mm');
    }

    if (daily.wind_speed_10m_max && daily.wind_direction_10m_dominant) {
      createHistoricalChart('hist-wind', dates, [
        { label: 'Max Wind Speed',          data: daily.wind_speed_10m_max,          color: '#ec489a', bg: 'rgba(236,72,153,0.1)' },
        { label: 'Dominant Wind Direction', data: daily.wind_direction_10m_dominant, color: '#14b8a6', bg: 'rgba(20,184,166,0.1)' },
      ], 'km/h / °');
    }

    if (airQualityData?.hourly) {
      const hourly = airQualityData.hourly;
      const dailyPM10 = {}, dailyPM25 = {};
      hourly.time.forEach((time, i) => {
        const date = new Date(time).toLocaleDateString();
        if (!dailyPM10[date]) { dailyPM10[date] = { sum: 0, count: 0 }; dailyPM25[date] = { sum: 0, count: 0 }; }
        if (hourly.pm10)  { dailyPM10[date].sum += hourly.pm10[i];  dailyPM10[date].count++; }
        if (hourly.pm2_5) { dailyPM25[date].sum += hourly.pm2_5[i]; dailyPM25[date].count++; }
      });
      const pmDates  = Object.keys(dailyPM10);
      const pm10Data = pmDates.map(d => dailyPM10[d].sum / dailyPM10[d].count);
      const pm25Data = pmDates.map(d => dailyPM25[d].sum / dailyPM25[d].count);
      if (pm10Data.length > 0) {
        createHistoricalChart('hist-pm', pmDates, [
          { label: 'PM10',  data: pm10Data, color: '#ef4444', bg: 'rgba(239,68,68,0.1)' },
          { label: 'PM2.5', data: pm25Data, color: '#f59e0b', bg: 'rgba(245,158,11,0.1)' },
        ], 'μg/m³');
      }
    }
  };

  const createHistoricalChart = (id, labels, datasetsConfig, yLabel) => {
    if (!Chart) return;
    const canvas = document.getElementById(id);
    if (!canvas) return;
    if (chartRefs.current[id]) chartRefs.current[id].destroy();
    chartRefs.current[id] = new Chart(canvas.getContext('2d'), {
      type: 'line',
      data: {
        labels,
        datasets: datasetsConfig.map(ds => ({
          label: ds.label,
          data: ds.data,
          borderColor: ds.color,
          backgroundColor: ds.bg,
          tension: 0.4,
          fill: true,
          pointRadius: 2,
          pointHoverRadius: 5,
          borderWidth: 2,
          pointBackgroundColor: ds.color,
        }))
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          zoom: {
            pan: { enabled: true, mode: 'x' },
            zoom: { wheel: { enabled: true }, pinch: { enabled: true }, mode: 'x' }
          },
          tooltip: {
            mode: 'index',
            intersect: false,
            backgroundColor: 'rgba(17,24,39,0.85)',
            titleColor: '#f9fafb',
            bodyColor: '#e5e7eb',
            padding: 10,
            cornerRadius: 10,
            callbacks: {
              label: (ctx) => {
                const ds = datasetsConfig[ctx.datasetIndex];
                if (ds.customLabels?.[ctx.dataIndex]) return `${ds.label}: ${ds.customLabels[ctx.dataIndex]}`;
                if (ctx.raw != null) return `${ds.label}: ${ctx.raw.toFixed(1)} ${yLabel}`;
                return `${ds.label}: N/A`;
              }
            }
          },
          legend: {
            display: true,
            position: 'top',
            labels: { usePointStyle: true, pointStyleWidth: 8, color: '#6b7280', font: { size: 11 } }
          }
        },
        scales: {
          x: {
            grid: { color: 'rgba(0,0,0,0.04)' },
            ticks: { maxRotation: 45, autoSkip: true, color: '#6b7280', font: { size: 12 } },
            title: { display: true, text: 'Date', color: '#333436', font: { size: 14 } }
          },
          y: {
            grid: { color: 'rgba(0,0,0,0.04)' },
            ticks: { color: '#6b7280', font: { size: 12 } },
            title: { display: true, text: yLabel, color: '#333436', font: { size: 14 } }
          }
        }
      }
    });
  };

  const resetZoom = (chartId) => {
    if (chartRefs.current[chartId]?.resetZoom) chartRefs.current[chartId].resetZoom();
  };

  const charts = [
    { id: 'hist-temp',   title: 'Temperature (Mean, Max, Min)', icon: <Thermometer size={24} color="#ffffff" />, accent: 'from-blue-400 to-indigo-500',   border: 'border-blue-200' },
    { id: 'hist-sun',    title: 'Sunrise & Sunset (IST)',        icon: <Sunrise     size={24} color="#ffffff" />, accent: 'from-amber-400 to-orange-400',  border: 'border-amber-200' },
    { id: 'hist-precip', title: 'Precipitation',                 icon: <CloudRain   size={24} color="#ffffff" />, accent: 'from-sky-400 to-cyan-500',      border: 'border-sky-200' },
    { id: 'hist-wind',   title: 'Wind Speed & Direction',        icon: <Wind        size={24} color="#ffffff" />, accent: 'from-pink-400 to-rose-500',     border: 'border-pink-200' },
    { id: 'hist-pm',     title: 'Air Quality (PM10, PM2.5)',      icon: <Factory     size={24} color="#ffffff" />, accent: 'from-red-400 to-rose-500',      border: 'border-red-200' },
  ];

  return (
    <div className="mb-6">
      <div className="bg-white rounded-3xl px-6 py-4 mb-4 shadow-md flex items-center gap-3">
        <span className="w-1.5 h-7 bg-purple-500 rounded-full" />
        <h2 className="text-xl font-bold text-gray-800">Historical Charts</h2>
        <span className="ml-auto text-sm text-gray-500 font-medium">
          {new Date(startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
          {' — '}
          {new Date(endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
        </span>
      </div>
      <div className="grid grid-cols-1 gap-3">
        {charts.map(chart => (
          <div key={chart.id} className={`bg-white rounded-3xl shadow-md border ${chart.border} overflow-hidden hover:-translate-y-1 hover:shadow-lg transition-all duration-300`}>
            <div className={`bg-gradient-to-r ${chart.accent} px-5 py-3 flex items-center justify-between`}>
              <div className="flex items-center gap-2 text-white font-semibold text-sm">
               <div className="bg-white/20 rounded-xl p-1.5">{chart.icon}</div> {chart.title}
              </div>
              <button
                onClick={() => resetZoom(chart.id)}
                className="flex items-center gap-1.5 bg-white/20 hover:bg-white/30 text-white text-xs font-medium px-3 py-1.5 rounded-full transition-all cursor-pointer"
              >
                <ZoomIn size={14} /> Reset Zoom
              </button>
            </div>
            <div className="p-3">
              <div className="w-full h-80 overflow-x-auto">
                <canvas id={chart.id} style={{ minWidth: '300px', height: '100%' }}></canvas>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default HistoricalCharts;
