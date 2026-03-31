import React, { useState, useEffect, useRef } from 'react';
import { MapPin, CloudSun, Search, X, Menu } from 'lucide-react';
import Navigation from './Navigation';
import { searchLocation } from '../services/weatherService';

const Header = ({ locationName, coordinates, activeTab, onTabChange, unitTemp, onUnitToggle }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const searchRef = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleSearch = async (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    if (query.trim().length < 3) { setSearchResults([]); setShowDropdown(false); return; }
    setSearching(true);
    const results = await searchLocation(query);
    setSearchResults(results);
    setShowDropdown(results.length > 0);
    setSearching(false);
  };

  const handleSelectLocation = (result) => {
    window.dispatchEvent(new CustomEvent('location-selected', { detail: result }));
    setSearchQuery('');
    setSearchResults([]);
    setShowDropdown(false);
    setMenuOpen(false);
  };

  const clearSearch = () => { setSearchQuery(''); setShowDropdown(false); setSearchResults([]); };

  return (
    <div className="sticky top-0 z-50 bg-black shadow-lg">
      <div className="max-w-7xl mx-auto px-3 py-3">

        <div className="flex items-center gap-3">

          <button
            className="md:hidden text-white p-1.5 rounded-xl bg-white/20 hover:bg-white/30 transition-colors shrink-0"
            onClick={() => setMenuOpen(prev => !prev)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <div className="min-w-0 flex-shrink-0">
            <h1 className="text-lg md:text-xl font-bold text-white flex items-center gap-2">
              <CloudSun size={26} color="#ffd700" />
              <span className="hidden sm:inline">Weather Dashboard</span>
              <span className="sm:hidden">Weather</span>
            </h1>
            <p className="text-xs text-white/80 flex items-center gap-1 mt-0.5">
              <MapPin size={18} color="#ff6b6b" />
              <span className="font-medium text-sm truncate max-w-[130px] sm:max-w-xs">{locationName}</span>
              {coordinates && (
                <span className="hidden md:inline opacity-75">
                  | {coordinates.latitude.toFixed(2)}°N, {coordinates.longitude.toFixed(2)}°E
                </span>
              )}
            </p>
          </div>

          <div className="relative hidden sm:block w-52 md:w-80 lg:80 pl-5" ref={searchRef}>
            <div className="flex items-center bg-white rounded-full px-3 py-2 gap-2 shadow-md">
              {searching
                ? <div className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin shrink-0" />
                : <Search size={15} color="#667eea" className="shrink-0" />
              }
              <input
                type="text"
                value={searchQuery}
                onChange={handleSearch}
                placeholder="Search location..."
                className="bg-transparent text-gray-700 placeholder-gray-400 text-sm outline-none w-full min-w-0"
              />
              {searchQuery && (
                <button onClick={clearSearch} className="shrink-0">
                  <X size={14} color="#667eea" />
                </button>
              )}
            </div>
            {showDropdown && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-2xl shadow-xl overflow-hidden z-50">
                {searchResults.map((result, i) => (
                  <button
                    key={i}
                    onClick={() => handleSelectLocation(result)}
                    className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-indigo-50 flex items-center gap-2 border-b border-gray-100 last:border-0 transition-colors cursor-pointer"
                  >
                    <MapPin size={14} color="#ef4444" />
                    <span className="truncate">{result.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="hidden md:flex ml-auto shrink-0">
            <Navigation activeTab={activeTab} onTabChange={onTabChange} unitTemp={unitTemp} onUnitToggle={onUnitToggle} />
          </div>
        
        <div className="sm:hidden mt-2" ref={searchRef}>
          <div className="flex items-center bg-white rounded-full px-2 py-2 gap-2 shadow-md">
            {searching
              ? <div className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin shrink-0" />
              : <Search size={15} color="#667eea" className="shrink-0" />
            }
            <input
              type="text"
              value={searchQuery}
              onChange={handleSearch}
              placeholder="Search location..."
              className="bg-transparent text-gray-700 placeholder-gray-400 text-sm outline-none w-full"
            />
            {searchQuery && (
              <button onClick={clearSearch} className="shrink-0">
                <X size={14} color="#667eea" />
              </button>
            )}
          </div>
          {showDropdown && (
            <div className="absolute left-4 right-4 mt-1 bg-white rounded-2xl shadow-xl overflow-hidden z-50">
              {searchResults.map((result, i) => (
                <button
                  key={i}
                  onClick={() => handleSelectLocation(result)}
                  className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-indigo-50 flex items-center gap-2 border-b border-gray-100 last:border-0 transition-colors cursor-pointer"
                >
                  <MapPin size={14} color="#ef4444" />
                  <span className="truncate">{result.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>
</div>
        {/* Mobile Nav Dropdown */}
        {menuOpen && (
          <div className="md:hidden mt-3 pb-1">
            <Navigation
              activeTab={activeTab}
              onTabChange={(tab) => { onTabChange(tab); setMenuOpen(false); }}
              unitTemp={unitTemp}
              onUnitToggle={onUnitToggle}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default Header;
