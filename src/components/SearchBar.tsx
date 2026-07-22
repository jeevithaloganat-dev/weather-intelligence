import React, { useState, useEffect, useRef } from 'react';
import { Search, MapPin, X, Loader2, History, Compass } from 'lucide-react';
import { CityResult } from '../types';
import { searchCities } from '../utils/weatherApi';

interface SearchBarProps {
  onSelectCity: (city: CityResult) => void;
  onSelectCurrentLocation: () => void;
  isLoadingLocation: boolean;
  selectedCityId?: number;
}

const POPULAR_CITIES: CityResult[] = [
  { id: 2643743, name: 'London', latitude: 51.5085, longitude: -0.1257, country: 'United Kingdom', timezone: 'Europe/London' },
  { id: 5128581, name: 'New York', latitude: 40.7143, longitude: -74.006, country: 'United States', admin1: 'New York', timezone: 'America/New_York' },
  { id: 1850147, name: 'Tokyo', latitude: 35.6895, longitude: 139.6917, country: 'Japan', timezone: 'Asia/Tokyo' },
  { id: 2988507, name: 'Paris', latitude: 48.8534, longitude: 2.3488, country: 'France', timezone: 'Europe/Paris' },
  { id: 2147714, name: 'Sydney', latitude: -33.8678, longitude: 151.2073, country: 'Australia', admin1: 'New South Wales', timezone: 'Australia/Sydney' },
  { id: 292223, name: 'Dubai', latitude: 25.2582, longitude: 55.3047, country: 'United Arab Emirates', timezone: 'Asia/Dubai' },
  { id: 1275339, name: 'Mumbai', latitude: 19.0728, longitude: 72.8826, country: 'India', admin1: 'Maharashtra', timezone: 'Asia/Kolkata' },
];

export const SearchBar: React.FC<SearchBarProps> = ({
  onSelectCity,
  onSelectCurrentLocation,
  isLoadingLocation,
  selectedCityId,
}) => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<CityResult[]>([]);
  const [isLoadingSearch, setIsLoadingSearch] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [recentSearches, setRecentSearches] = useState<CityResult[]>([]);

  const dropdownRef = useRef<HTMLDivElement>(null);

  // Load recent searches from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('weather_recent_cities');
      if (saved) {
        setRecentSearches(JSON.parse(saved));
      }
    } catch (e) {
      console.error('Failed to parse recent cities:', e);
    }
  }, []);

  // Save recent search
  const handleCityChosen = (city: CityResult) => {
    onSelectCity(city);
    setQuery('');
    setIsOpen(false);

    setRecentSearches((prev) => {
      const filtered = prev.filter((c) => c.id !== city.id && c.name.toLowerCase() !== city.name.toLowerCase());
      const updated = [city, ...filtered].slice(0, 5);
      try {
        localStorage.setItem('weather_recent_cities', JSON.stringify(updated));
      } catch (e) {
        console.error('Failed to save recent cities:', e);
      }
      return updated;
    });
  };

  // Debounced search
  useEffect(() => {
    if (!query.trim() || query.length < 2) {
      setSuggestions([]);
      setIsLoadingSearch(false);
      return;
    }

    setIsLoadingSearch(true);
    const timer = setTimeout(async () => {
      const results = await searchCities(query);
      setSuggestions(results);
      setIsLoadingSearch(false);
      setIsOpen(true);
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  // Click outside listener
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="w-full max-w-4xl mx-auto space-y-3 relative z-30" ref={dropdownRef}>
      <div className="flex flex-col sm:flex-row gap-2.5 items-stretch">
        {/* Main Search Input */}
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            {isLoadingSearch ? (
              <Loader2 className="w-5 h-5 animate-spin text-sky-400" />
            ) : (
              <Search className="w-5 h-5 text-slate-400" />
            )}
          </div>

          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsOpen(true);
            }}
            onFocus={() => setIsOpen(true)}
            placeholder="Search city name (e.g., London, Tokyo, Chicago, Paris)..."
            className="w-full pl-11 pr-10 py-3 rounded-xl bg-slate-800/90 border border-slate-700/80 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/80 focus:border-sky-500 transition-all text-sm sm:text-base shadow-lg"
          />

          {query && (
            <button
              onClick={() => {
                setQuery('');
                setSuggestions([]);
              }}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Current Location Button */}
        <button
          onClick={onSelectCurrentLocation}
          disabled={isLoadingLocation}
          className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-medium text-sm transition-all shadow-lg shadow-sky-600/20 active:scale-[0.98] disabled:opacity-50 shrink-0"
        >
          {isLoadingLocation ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <MapPin className="w-4 h-4" />
          )}
          <span>{isLoadingLocation ? 'Locating...' : 'Use My Location'}</span>
        </button>
      </div>

      {/* Autocomplete & Recent Dropdown */}
      {isOpen && (
        <div className="absolute left-0 right-0 top-full mt-2 bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden divide-y divide-slate-800 z-50">
          {/* Search results list */}
          {query.length >= 2 ? (
            <div className="max-h-64 overflow-y-auto">
              {isLoadingSearch ? (
                <div className="p-4 text-center text-slate-400 text-sm flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-sky-400" />
                  Searching cities...
                </div>
              ) : suggestions.length > 0 ? (
                suggestions.map((city) => (
                  <button
                    key={`${city.id}-${city.latitude}-${city.longitude}`}
                    onClick={() => handleCityChosen(city)}
                    className="w-full px-4 py-3 text-left hover:bg-slate-800 flex items-center justify-between group transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-1.5 rounded-lg bg-slate-800 group-hover:bg-sky-500/20 text-slate-400 group-hover:text-sky-400 transition-colors">
                        <MapPin className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-white group-hover:text-sky-300">
                          {city.name}
                        </div>
                        <div className="text-xs text-slate-400">
                          {[city.admin1, city.country].filter(Boolean).join(', ')}
                        </div>
                      </div>
                    </div>
                    <span className="text-xs text-slate-500 font-mono">
                      {city.latitude.toFixed(2)}°, {city.longitude.toFixed(2)}°
                    </span>
                  </button>
                ))
              ) : (
                <div className="p-6 text-center text-slate-400 text-sm">
                  <p className="font-medium text-slate-300">City not found.</p>
                  <p className="text-xs text-slate-500 mt-1">
                    Try checking the spelling or typing a larger city nearby.
                  </p>
                </div>
              )}
            </div>
          ) : (
            <>
              {/* Recent Searches */}
              {recentSearches.length > 0 && (
                <div className="p-3">
                  <div className="text-xs font-semibold text-slate-400 px-2 mb-2 flex items-center gap-1.5">
                    <History className="w-3.5 h-3.5 text-sky-400" />
                    RECENT SEARCHES
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {recentSearches.map((city) => (
                      <button
                        key={`recent-${city.id}`}
                        onClick={() => handleCityChosen(city)}
                        className="px-3 py-2 rounded-lg bg-slate-800/60 hover:bg-slate-800 text-left text-xs text-slate-200 flex items-center justify-between transition-colors"
                      >
                        <span className="font-medium truncate">{city.name}</span>
                        <span className="text-slate-500 text-[10px] ml-2 shrink-0">
                          {city.country || ''}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Popular Cities */}
              <div className="p-3">
                <div className="text-xs font-semibold text-slate-400 px-2 mb-2 flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5 text-emerald-400" />
                  POPULAR CITIES
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {POPULAR_CITIES.map((city) => (
                    <button
                      key={`pop-${city.id}`}
                      onClick={() => handleCityChosen(city)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                        selectedCityId === city.id
                          ? 'bg-sky-500 text-white'
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
                      }`}
                    >
                      {city.name}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* Quick Pills for Popular Cities on Page */}
      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 pt-1">
        <span className="font-medium text-slate-500 shrink-0">Quick Select:</span>
        {POPULAR_CITIES.slice(0, 5).map((city) => (
          <button
            key={`pill-${city.id}`}
            onClick={() => onSelectCity(city)}
            className="px-2.5 py-1 rounded-full bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/60 text-slate-300 hover:text-sky-300 transition-colors"
          >
            {city.name}
          </button>
        ))}
      </div>
    </div>
  );
};
