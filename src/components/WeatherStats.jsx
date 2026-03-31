import React from 'react';
import { formatTemperature, formatTime } from '../utils/helpers';
import {
  Thermometer, Droplets, Sunrise, Sunset, Wind, Gauge,
  Sun, CloudRain, FlaskConical, Factory, Flame, Wind as WindIcon,
  Activity, AlertCircle
} from 'lucide-react';

const StatCard = ({ icon, label, value, sub, bg, progress }) => (
  <div className={`relative bg-gradient-to-br ${bg} rounded-2xl p-4 text-white shadow-md hover:-translate-y-1 hover:shadow-xl transition-all duration-300 overflow-hidden`}>
    <div className="absolute -right-4 -top-4 w-16 h-16 rounded-full bg-white/10" />
    <div className="absolute -right-2 -bottom-5 w-24 h-24 rounded-full bg-white/10" />
    <div className="relative z-10">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-semibold uppercase tracking-widest opacity-80">{label}</span>
        <div className="bg-white/20 rounded-xl p-1.5">{icon}</div>
      </div>
      <div className="text-2xl font-bold mb-0.5">{value}</div>
      <div className="text-xs opacity-75 font-medium">{sub}</div>
      {progress !== undefined && (
        <div className="mt-2.5 h-1.5 bg-white/30 rounded-full overflow-hidden">
          <div className="h-full bg-white rounded-full transition-all duration-700" style={{ width: `${Math.min(progress, 100)}%` }} />
        </div>
      )}
    </div>
  </div>
);

const SectionCard = ({ title, accentColor, children, cols = 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4' }) => (
  <div className="bg-white rounded-3xl p-5 mb-5 shadow-md">
    <h2 className="text-base font-bold mb-4 pb-2.5 border-b-2 border-gray-100 text-gray-800 flex items-center gap-2">
      <span className={`w-1 h-5 ${accentColor} rounded-full`} />
      {title}
    </h2>
    <div className={`grid ${cols} gap-3`}>
      {children}
    </div>
  </div>
);

const WeatherStats = ({ daily, current, airQuality, unitTemp }) => {
  if (!daily || !current) return null;
  const tempStats = [
    {
      icon: <Thermometer size={24} color="#fff" />,
      label: 'Current Temp',
      value: formatTemperature(current.temperature_2m, unitTemp),
      sub: 'Right now',
      bg: 'from-orange-400 to-red-500',
    },
    {
      icon: <Thermometer size={24} color="#fff" />,
      label: 'Min Temp',
      value: formatTemperature(daily.temperature_2m_min?.[0], unitTemp),
      sub: 'Today minimum',
      bg: 'from-sky-400 to-blue-500',
    },
    {
      icon: <Thermometer size={24} color="#fff" />,
      label: 'Max Temp',
      value: formatTemperature(daily.temperature_2m_max?.[0], unitTemp),
      sub: 'Today maximum',
      bg: 'from-rose-400 to-pink-600',
    },
  ];
  const atmosStats = [
    {
      icon: <Droplets size={24} color="#fff" />,
      label: 'Precipitation',
      value: `${current.precipitation || 0} mm`,
      sub: 'Current precipitation',
      bg: 'from-cyan-400 to-teal-500',
    },
    {
      icon: <Gauge size={24} color="#fff" />,
      label: 'Humidity',
      value: `${current.relative_humidity_2m}%`,
      sub: 'Relative humidity',
      bg: 'from-blue-400 to-indigo-500',
      progress: current.relative_humidity_2m,
    },
    {
      icon: <Sun size={24} color="#fff" />,
      label: 'UV Index',
      value: current.uv_index ?? '--',
      sub: uvLabel(current.uv_index),
      bg: 'from-yellow-400 to-orange-400',
      progress: Math.min(((current.uv_index ?? 0) / 11) * 100, 100),
    },
  ];
  const sunStats = [
    {
      icon: <Sunrise size={24} color="#fff" />,
      label: 'Sunrise',
      value: formatTime(daily.sunrise?.[0]),
      sub: 'Morning sunrise',
      bg: 'from-amber-400 to-yellow-400',
    },
    {
      icon: <Sunset size={24} color="#fff" />,
      label: 'Sunset',
      value: formatTime(daily.sunset?.[0]),
      sub: 'Evening sunset',
      bg: 'from-orange-500 to-red-400',
    },
  ];
  const windStats = [
    {
      icon: <Wind size={24} color="#fff" />,
      label: 'Max Wind Speed',
      value: `${daily.wind_speed_10m_max?.[0] ?? '--'} km/h`,
      sub: 'Today maximum',
      bg: 'from-violet-400 to-purple-600',
    },
    {
      icon: <CloudRain size={24} color="#fff" />,
      label: 'Precip Probability',
      value: `${daily.precipitation_probability_max?.[0] ?? '--'}%`,
      sub: 'Max chance today',
      bg: 'from-blue-500 to-cyan-500',
      progress: daily.precipitation_probability_max?.[0],
    },
  ];

  const airStats = airQuality ? [
    {
      icon: <Activity size={24} color="#fff" />,
      label: 'EU AQI according INDIA',
      value: airQuality.european_aqi ?? '--',
      sub: `EAQI — ${aqiEuLabel(airQuality.european_aqi)}`,
      bg: 'from-emerald-500 to-teal-600',
      progress: airQuality.european_aqi != null ? Math.min((airQuality.european_aqi / 100) * 100, 100) : undefined,
    },
    {
      icon: <AlertCircle size={24} color="#fff" />,
      label: 'US AQI according INDIA',
      value: airQuality.us_aqi ?? '--',
      sub: `USAQI — ${aqiUsLabel(airQuality.us_aqi)}`,
      bg: 'from-teal-500 to-cyan-600',
      progress: airQuality.us_aqi != null ? Math.min((airQuality.us_aqi / 300) * 100, 100) : undefined,
    },
    {
      icon: <Factory size={24} color="#fff" />,
      label: 'PM10',
      value: `${airQuality.pm10 ?? '--'}`,
      sub: `μg/m³ — ${aqiLabel(airQuality.pm10, 'pm10')}`,
      bg: 'from-red-400 to-rose-600',
      progress: airQuality.pm10 != null ? Math.min((airQuality.pm10 / 150) * 100, 100) : undefined,
    },
    {
      icon: <Factory size={24} color="#fff" />,
      label: 'PM2.5',
      value: `${airQuality.pm2_5 ?? '--'}`,
      sub: `μg/m³ — ${aqiLabel(airQuality.pm2_5, 'pm25')}`,
      bg: 'from-orange-400 to-amber-500',
      progress: airQuality.pm2_5 != null ? Math.min((airQuality.pm2_5 / 75) * 100, 100) : undefined,
    },
    {
      icon: <Flame size={24} color="#fff" />,
      label: 'CO',
      value: `${airQuality.carbon_monoxide ?? '--'}`,
      sub: 'μg/m³ — Carbon Monoxide',
      bg: 'from-gray-500 to-gray-700',
    },
    {
      icon: <FlaskConical size={24} color="#fff" />,
      label: 'CO₂',
      value: `${airQuality.carbon_dioxide ?? '--'}`,
      sub: 'ppm — Carbon Dioxide',
      bg: 'from-lime-500 to-green-600',
    },
    {
      icon: <FlaskConical size={24} color="#fff" />,
      label: 'NO₂',
      value: `${airQuality.nitrogen_dioxide ?? '--'}`,
      sub: 'μg/m³ — Nitrogen Dioxide',
      bg: 'from-purple-400 to-violet-600',
    },
    {
      icon: <FlaskConical size={24} color="#fff" />,
      label: 'SO₂',
      value: `${airQuality.sulphur_dioxide ?? '--'}`,
      sub: 'μg/m³ — Sulphur Dioxide',
      bg: 'from-yellow-500 to-amber-600',
    },
  ] : [];

  return (
    <div>
  
      <SectionCard title="Temperature" accentColor="bg-orange-400" cols="grid-cols-1 sm:grid-cols-3">
        {tempStats.map((s, i) => <StatCard key={i} {...s} />)}
      </SectionCard>

      <SectionCard title="Atmospheric Conditions" accentColor="bg-blue-400" cols="grid-cols-1 sm:grid-cols-3">
        {atmosStats.map((s, i) => <StatCard key={i} {...s} />)}
      </SectionCard>

      <SectionCard title="Sun Cycle" accentColor="bg-amber-400" cols="grid-cols-2">
        {sunStats.map((s, i) => <StatCard key={i} {...s} />)}
      </SectionCard>

      <SectionCard title="Wind & Air" accentColor="bg-violet-400" cols="grid-cols-2">
        {windStats.map((s, i) => <StatCard key={i} {...s} />)}
      </SectionCard>

      {airStats.length > 0 && (
        <SectionCard title="Air Quality Metrics" accentColor="bg-rose-500" cols="grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
          {airStats.map((s, i) => <StatCard key={i} {...s} />)}
        </SectionCard>
      )}
    </div>
  );
};

function uvLabel(uv) {
  if (uv == null) return '--';
  if (uv <= 2) return 'Low';
  if (uv <= 5) return 'Moderate';
  if (uv <= 7) return 'High';
  if (uv <= 10) return 'Very High';
  return 'Extreme';
}

function aqiLabel(val, type) {
  if (val == null) return '--';
  if (type === 'pm10') {
    if (val <= 50) return 'Good';
    if (val <= 100) return 'Moderate';
    if (val <= 150) return 'Unhealthy';
    return 'Hazardous';
  }
  if (val <= 12) return 'Good';
  if (val <= 35) return 'Moderate';
  if (val <= 55) return 'Unhealthy';
  return 'Hazardous';
}

function aqiEuLabel(val) {
  if (val == null) return '--';
  if (val <= 20) return 'Good';
  if (val <= 40) return 'Fair';
  if (val <= 60) return 'Moderate';
  if (val <= 80) return 'Poor';
  if (val <= 100) return 'Very Poor';
  return 'Extremely Poor';
}

function aqiUsLabel(val) {
  if (val == null) return '--';
  if (val <= 50) return 'Good';
  if (val <= 100) return 'Moderate';
  if (val <= 150) return 'Unhealthy (Sensitive)';
  if (val <= 200) return 'Unhealthy';
  if (val <= 300) return 'Very Unhealthy';
  return 'Hazardous';
}

export default WeatherStats;
