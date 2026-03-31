import React, { useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';
import zoomPlugin from 'chartjs-plugin-zoom';
import { Thermometer, Droplets, CloudRain, Eye, Wind, Factory, ZoomIn } from 'lucide-react';

Chart.register(zoomPlugin);

const HourlyCharts = ({ hourlyData, unitTemp, airQualityData }) => {
  const chartRefs = useRef({});

  useEffect(() => {
    if (hourlyData?.hourly) drawAllCharts();
    return () => {
      Object.values(chartRefs.current).forEach(c => { if (c) c.destroy(); });
      chartRefs.current = {};
    };
  }, [hourlyData, unitTemp, airQualityData]);

  const drawAllCharts = () => {
    const hourly = hourlyData.hourly;
    console.log("hour", hourly)
    const times = hourly.time.map(t => new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    const tempData = hourly.temperature_2m.map(v => unitTemp === 'C' ? v : (v * 9 / 5 + 32));

    createChart('chart-temp',     'Temperature',      tempData,                        `°${unitTemp}`, '#f97316', 'rgba(249,115,22,0.1)');
    createChart('chart-humidity', 'Relative Humidity', hourly.relative_humidity_2m,    '%',            '#3b82f6', 'rgba(59,130,246,0.1)');
    createChart('chart-precip',   'Precipitation',     hourly.precipitation,           'mm',           '#0ea5e9', 'rgba(14,165,233,0.1)');

    const visData = hourly.visibility ? hourly.visibility.map(v => v / 1000) : [];
    if (visData.length) createChart('chart-visibility', 'Visibility', visData, 'km', '#10b981', 'rgba(16,185,129,0.1)');

    createChart('chart-wind', 'Wind Speed', hourly.wind_speed_10m, 'km/h', '#8b5cf6', 'rgba(139,92,246,0.1)');

    const pm10Data = airQualityData?.hourly?.pm10;
    const pm25Data = airQualityData?.hourly?.pm2_5;
    const pmLabels = airQualityData?.hourly?.time?.map(t =>
      new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    ) || times;

    if (pm10Data?.length && pm25Data?.length) {
      const canvas = document.getElementById('chart-pm');
      if (canvas) {
        if (chartRefs.current['chart-pm']) chartRefs.current['chart-pm'].destroy();
        chartRefs.current['chart-pm'] = new Chart(canvas.getContext('2d'), {
          type: 'line',
          data: {
            labels: pmLabels,
            datasets: [
              { label: 'PM10 (μg/m³)',  data: pm10Data, borderColor: '#ef4444', backgroundColor: 'rgba(239,68,68,0.1)',  tension: 0.4, fill: true, pointRadius: 3, pointHoverRadius: 6, borderWidth: 2 },
              { label: 'PM2.5 (μg/m³)', data: pm25Data, borderColor: '#f59e0b', backgroundColor: 'rgba(245,158,11,0.1)', tension: 0.4, fill: true, pointRadius: 3, pointHoverRadius: 6, borderWidth: 2 }
            ]
          },
          options: {
            ...getChartOptions('μg/m³'),
            plugins: {
              ...getChartOptions('μg/m³').plugins,
              legend: { display: true, position: 'top', labels: { usePointStyle: true, color: '#6b7280', font: { size: 11 } } }
            }
          }
        });
      }
    }
  };

  const createChart = (id, label, data, unit, color, bgColor) => {
    const canvas = document.getElementById(id);
    if (!canvas || !data.length) return;
    if (chartRefs.current[id]) chartRefs.current[id].destroy();
    const times = hourlyData?.hourly?.time.map(t =>
      new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    ) || [];
    chartRefs.current[id] = new Chart(canvas.getContext('2d'), {
      type: 'line',
      data: {
        labels: times,
        datasets: [{
          label, data,
          borderColor: color,
          backgroundColor: bgColor,
          tension: 0.4,
          fill: true,
          pointRadius: 3,
          pointHoverRadius: 6,
          borderWidth: 2,
          pointBackgroundColor: color,
        }]
      },
      options: getChartOptions(unit)
    });
  };

  const getChartOptions = (yLabel) => ({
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
      },
      legend: { display: false }
    },
    scales: {
      x: {
        grid: { color: 'rgba(0,0,0,0.04)' },
        ticks: { maxRotation: 45, autoSkip: true, color: '#6b7280', font: { size: 11 } },
        title: { display: true, text: 'Time', color: '#333436', font: { size: 14 } }
      },
      y: {
        grid: { color: 'rgba(0,0,0,0.04)' },
        ticks: { color: '#6b7280', font: { size: 11 } },
        title: { display: true, text: yLabel, color: '#333436', font: { size: 14 } }
      }
    }
  });

  const resetZoom = (chartId) => {
    if (chartRefs.current[chartId]) chartRefs.current[chartId].resetZoom();
  };

  const charts = [
    { id: 'chart-temp',       title: 'Temperature',       icon: <Thermometer size={24} color="#ffffff" />, accent: 'from-orange-400 to-red-400',   border: 'border-orange-200', badge: 'bg-orange-50 text-orange-600' },
    { id: 'chart-humidity',   title: 'Relative Humidity', icon: <Droplets    size={24} color="#ffffff" />, accent: 'from-blue-400 to-indigo-400',  border: 'border-blue-200',   badge: 'bg-blue-50 text-blue-600' },
    { id: 'chart-precip',     title: 'Precipitation',     icon: <CloudRain   size={24} color="#ffffff" />, accent: 'from-sky-400 to-cyan-400',     border: 'border-sky-200',    badge: 'bg-sky-50 text-sky-600' },
    { id: 'chart-visibility', title: 'Visibility',        icon: <Eye         size={24} color="#ffffff" />, accent: 'from-emerald-400 to-teal-400', border: 'border-emerald-200',badge: 'bg-emerald-50 text-emerald-600' },
    { id: 'chart-wind',       title: 'Wind Speed (10m)',  icon: <Wind        size={24} color="#ffffff" />, accent: 'from-violet-400 to-purple-400',border: 'border-violet-200', badge: 'bg-violet-50 text-violet-600' },
    { id: 'chart-pm',         title: 'PM10 & PM2.5',      icon: <Factory     size={24} color="#ffffff" />, accent: 'from-red-400 to-rose-400',     border: 'border-red-200',    badge: 'bg-red-50 text-red-600' },
  ];

  return (
    <div className="mb-6">
      {/* Section Header */}
      {/* <div className="bg-white rounded-3xl px-6 py-4 mb-4 shadow-md flex items-center gap-3">
        <span className="w-1.5 h-7 bg-indigo-500 rounded-full" />
        <h2 className="text-xl font-bold text-gray-800">
          Hourly Forecast
        </h2>
        <span className="ml-auto text-sm text-gray-500 font-medium">
          {new Date(selectedDate).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
        </span>
      </div> */}

      <div className="grid grid-cols-1  gap-4">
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

export default HourlyCharts;
