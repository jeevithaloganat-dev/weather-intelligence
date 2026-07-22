import React from 'react';
import { AlertCircle, MapPin, Search, Compass } from 'lucide-react';
import { CityResult } from '../types';

interface CityNotFoundProps {
  searchedName?: string;
  onResetSearch: () => void;
  onSelectCity: (city: CityResult) => void;
  onSelectCurrentLocation: () => void;
}

const POPULAR_CITIES: CityResult[] = [
  { id: 2643743, name: 'London', latitude: 51.5085, longitude: -0.1257, country: 'United Kingdom', timezone: 'Europe/London' },
  { id: 5128581, name: 'New York', latitude: 40.7143, longitude: -74.006, country: 'United States', admin1: 'New York', timezone: 'America/New_York' },
  { id: 1850147, name: 'Tokyo', latitude: 35.6895, longitude: 139.6917, country: 'Japan', timezone: 'Asia/Tokyo' },
  { id: 2988507, name: 'Paris', latitude: 48.8534, longitude: 2.3488, country: 'France', timezone: 'Europe/Paris' },
  { id: 2147714, name: 'Sydney', latitude: -33.8678, longitude: 151.2073, country: 'Australia', admin1: 'New South Wales', timezone: 'Australia/Sydney' },
];

export const CityNotFound: React.FC<CityNotFoundProps> = ({
  searchedName,
  onResetSearch,
  onSelectCity,
  onSelectCurrentLocation,
}) => {
  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-8 lg:p-12 text-center shadow-2xl backdrop-blur-xl max-w-2xl mx-auto my-8 space-y-6">
      <div className="mx-auto w-16 h-16 rounded-full bg-red-500/10 border border-red-500/30 text-red-400 flex items-center justify-center animate-bounce-subtle">
        <AlertCircle className="w-8 h-8" />
      </div>

      <div className="space-y-2">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white">City not found.</h2>
        <p className="text-sm text-slate-300">
          We couldn't locate weather data for{' '}
          {searchedName ? (
            <span className="text-sky-400 font-semibold">"{searchedName}"</span>
          ) : (
            'the requested location'
          )}
          .
        </p>
      </div>

      <div className="p-4 bg-slate-800/60 rounded-2xl border border-slate-700/60 text-xs text-slate-400 text-left space-y-2">
        <p className="font-semibold text-slate-300 flex items-center gap-1.5">
          <Search className="w-3.5 h-3.5 text-sky-400" />
          Tips for better results:
        </p>
        <ul className="list-disc list-inside space-y-1 pl-1">
          <li>Check for typos or misspellings in the city name.</li>
          <li>Try typing a major city nearby or adding the country name (e.g., "Paris, France").</li>
          <li>Use your device's current location directly.</li>
        </ul>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
        <button
          onClick={onSelectCurrentLocation}
          className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-semibold text-sm transition-all shadow-lg flex items-center justify-center gap-2"
        >
          <MapPin className="w-4 h-4" />
          <span>Use Current Location</span>
        </button>

        <button
          onClick={onResetSearch}
          className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-medium text-sm transition-all"
        >
          Try Another Search
        </button>
      </div>

      {/* Popular cities quick list */}
      <div className="pt-4 border-t border-slate-800">
        <p className="text-xs font-semibold text-slate-400 mb-3 flex items-center justify-center gap-1.5">
          <Compass className="w-3.5 h-3.5 text-emerald-400" />
          Or choose a popular city:
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          {POPULAR_CITIES.map((city) => (
            <button
              key={`notfound-city-${city.id}`}
              onClick={() => onSelectCity(city)}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 hover:text-white border border-slate-700 transition-colors"
            >
              {city.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
