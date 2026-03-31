import React, { useState, useEffect, useRef } from 'react';
import CurrentWeather from './components/CurrentWeather';
import HistoricalWeather from './components/HistoricalWeather';
import LoadingSpinner from './components/LoadingSpinner';
import Header from './components/Header';
import { getCurrentPosition, getLocationName } from './services/weatherService';
import { MapPin, CloudSun, AlertTriangle } from 'lucide-react';
import './index.css';
import HourlyWeather from './components/HourlyWeather';

function App() {
  const [activeTab, setActiveTab] = useState('current');
  const [coordinates, setCoordinates] = useState(null);
  const [locationName, setLocationName] = useState('Getting your location...');
  const [unitTemp, setUnitTemp] = useState('C');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => { getLocation(); }, []);

  // Listen for location selected from Header
  useEffect(() => {
    const handler = (e) => {
      const result = e.detail;
      setCoordinates({ latitude: result.latitude, longitude: result.longitude });
      setLocationName(result.name.split(',').slice(0, 2).join(','));
    };
    window.addEventListener('location-selected', handler);
    return () => window.removeEventListener('location-selected', handler);
  }, []);

  const getLocation = async () => {
    setLoading(true);
    setError(null);
    try {
      const position = await getCurrentPosition();
      const { latitude, longitude } = position.coords;
      setCoordinates({ latitude, longitude });
      const name = await getLocationName(latitude, longitude);
      setLocationName(name);
    } catch (err) {
      setError('Unable to get your location. Please allow GPS access and refresh the page.');
    } finally {
      setLoading(false);
    }
  };

  const handleUnitToggle = () => setUnitTemp(prev => prev === 'C' ? 'F' : 'C');

  if (loading) {
    return (
      <div className="bg-white p-6">
          <LoadingSpinner message="Detecting your location..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-indigo-100 to-purple-100">

      {/* Sticky Header */}
      <Header
        locationName={locationName}
        coordinates={coordinates}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        unitTemp={unitTemp}
        onUnitToggle={handleUnitToggle}
      />

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-4">
        {error && (
          <div className="flex items-center justify-center gap-2 bg-red-100 text-red-700 border-l-4 border-red-500 rounded-xl px-4 py-3 mb-6">
            <AlertTriangle size={20} color="#c33" /> {error}
          </div>
        )}

        {coordinates && (
          <>
            {activeTab === 'current' && <CurrentWeather coordinates={coordinates} unitTemp={unitTemp} />}
            {activeTab === 'hourly' && <HourlyWeather coordinates={coordinates} unitTemp={unitTemp} />}
            {activeTab === 'historical' && <HistoricalWeather coordinates={coordinates} unitTemp={unitTemp} />}
          </>
        )}

        <footer className="text-center py-5 text-black opacity-80 text-sm">
          <p>Data provided by Open-Meteo API | Real-time Weather Data</p>
        </footer>
      </div>
    </div>
  );
}

export default App;
