import React from 'react';
import { CloudSun, RefreshCw, Thermometer, Wind } from 'lucide-react';
import { SpeedUnit, TempUnit } from '../types';

interface HeaderProps {
  tempUnit: TempUnit;
  speedUnit: SpeedUnit;
  onToggleTempUnit: (unit: TempUnit) => void;
  onToggleSpeedUnit: (unit: SpeedUnit) => void;
  onRefresh: () => void;
  isRefreshing: boolean;
  cityName?: string;
  countryName?: string;
}

export const Header: React.FC<HeaderProps> = ({
  tempUnit,
  speedUnit,
  onToggleTempUnit,
  onToggleSpeedUnit,
  onRefresh,
  isRefreshing,
  cityName,
  countryName,
}) => {
  return (
    <header className="w-full bg-slate-900/80 backdrop-blur-md border-b border-slate-800 sticky top-0 z-40 px-4 lg:px-8 py-3 transition-colors">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
        {/* Logo & App Title */}
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-gradient-to-tr from-sky-500 to-blue-600 text-white shadow-lg shadow-sky-500/20">
            <CloudSun className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
              Weather<span className="text-sky-400 font-extrabold">Intel</span>
            </h1>
            <p className="text-xs text-slate-400 hidden sm:block">
              Real-time forecast & intelligent insights
            </p>
          </div>
        </div>

        {/* Current location tag if loaded */}
        {cityName && (
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-800/80 border border-slate-700/60 text-xs text-slate-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span>
              {cityName}
              {countryName ? `, ${countryName}` : ''}
            </span>
          </div>
        )}

        {/* Controls: Units & Refresh */}
        <div className="flex items-center gap-3">
          {/* Temperature Unit Toggle */}
          <div className="inline-flex items-center p-1 rounded-xl bg-slate-800 border border-slate-700 text-xs font-medium">
            <button
              onClick={() => onToggleTempUnit('C')}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                tempUnit === 'C'
                  ? 'bg-sky-500 text-white shadow-md font-semibold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              °C
            </button>
            <button
              onClick={() => onToggleTempUnit('F')}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                tempUnit === 'F'
                  ? 'bg-sky-500 text-white shadow-md font-semibold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              °F
            </button>
          </div>

          {/* Speed Unit Toggle */}
          <div className="inline-flex items-center p-1 rounded-xl bg-slate-800 border border-slate-700 text-xs font-medium">
            <button
              onClick={() => onToggleSpeedUnit('kmh')}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                speedUnit === 'kmh'
                  ? 'bg-blue-600 text-white shadow-md font-semibold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              km/h
            </button>
            <button
              onClick={() => onToggleSpeedUnit('mph')}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                speedUnit === 'mph'
                  ? 'bg-blue-600 text-white shadow-md font-semibold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              mph
            </button>
          </div>

          {/* Refresh Button */}
          <button
            onClick={onRefresh}
            disabled={isRefreshing}
            title="Refresh weather data"
            className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-all disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-sky-400' : ''}`} />
          </button>
        </div>
      </div>
    </header>
  );
};
