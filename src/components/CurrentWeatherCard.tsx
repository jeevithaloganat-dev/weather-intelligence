import React from 'react';
import {
  Wind,
  Droplets,
  Gauge,
  Sun,
  Eye,
  ArrowUp,
  ArrowDown,
  Sunrise,
  Sunset,
  Navigation,
} from 'lucide-react';
import { FullWeatherData, SpeedUnit, TempUnit } from '../types';
import { formatSpeed, formatTemp, getWindDirectionLabel } from '../utils/weatherApi';
import { getWeatherInfo } from '../utils/weatherCodes';

interface CurrentWeatherCardProps {
  data: FullWeatherData;
  tempUnit: TempUnit;
  speedUnit: SpeedUnit;
}

export const CurrentWeatherCard: React.FC<CurrentWeatherCardProps> = ({
  data,
  tempUnit,
  speedUnit,
}) => {
  const current = data.current;
  const weatherInfo = getWeatherInfo(current.weatherCode);
  const IconComponent = weatherInfo.icon;

  const todayMaxC = data.daily.temperature2mMax[0] ?? current.temperature;
  const todayMinC = data.daily.temperature2mMin[0] ?? current.temperature;

  const sunriseISO = data.daily.sunrise[0];
  const sunsetISO = data.daily.sunset[0];

  const formatTimeOnly = (isoStr?: string) => {
    if (!isoStr) return '--:--';
    try {
      const date = new Date(isoStr);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '--:--';
    }
  };

  const currentDateFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div
      className={`relative overflow-hidden rounded-3xl border border-slate-700/80 bg-gradient-to-br ${weatherInfo.bgGradient} p-6 lg:p-8 shadow-2xl backdrop-blur-xl transition-all duration-500`}
    >
      {/* Background Subtle Glow Accent */}
      <div className="absolute -right-16 -top-16 w-64 h-64 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 flex flex-col justify-between h-full space-y-6">
        {/* Top Header Row: City Name & Date */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-sky-400 bg-sky-500/10 border border-sky-500/20 px-2.5 py-0.5 rounded-full">
                Current Weather
              </span>
              <span className="text-xs text-slate-400 font-mono">
                {currentDateFormatted}
              </span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-1.5 tracking-tight">
              {data.city.name}
            </h2>
            <p className="text-sm text-slate-300 font-medium">
              {[data.city.admin1, data.city.country].filter(Boolean).join(', ')}
            </p>
          </div>

          {/* Condition Icon Badge */}
          <div className="flex items-center gap-3 bg-slate-900/60 border border-slate-700/60 p-3.5 rounded-2xl shadow-lg backdrop-blur-md">
            <IconComponent className="w-10 h-10 text-sky-400 animate-bounce-subtle" />
            <div className="text-right">
              <div className="text-base font-bold text-white">{weatherInfo.label}</div>
              <div className="text-xs text-slate-400">
                {current.isDay ? 'Daytime' : 'Nighttime'}
              </div>
            </div>
          </div>
        </div>

        {/* Main Temperature Showcase */}
        <div className="flex flex-col sm:flex-row items-start sm:items-baseline justify-between gap-6 py-2 border-y border-slate-700/40">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-6xl sm:text-7xl font-black text-white tracking-tight">
                {formatTemp(current.temperature, tempUnit)}
              </span>
            </div>
            <p className="text-sm text-slate-300 mt-1 font-medium">
              Feels like{' '}
              <span className="text-white font-semibold">
                {formatTemp(current.apparentTemperature, tempUnit)}
              </span>
            </p>
          </div>

          {/* Day High / Low Pills */}
          <div className="flex items-center gap-4 bg-slate-900/50 p-3 rounded-2xl border border-slate-700/50">
            <div className="flex items-center gap-1.5">
              <div className="p-1.5 rounded-lg bg-red-500/20 text-red-400">
                <ArrowUp className="w-4 h-4" />
              </div>
              <div>
                <div className="text-[10px] text-slate-400 font-semibold uppercase">High</div>
                <div className="text-sm font-bold text-white">
                  {formatTemp(todayMaxC, tempUnit)}
                </div>
              </div>
            </div>

            <div className="h-8 w-px bg-slate-700" />

            <div className="flex items-center gap-1.5">
              <div className="p-1.5 rounded-lg bg-blue-500/20 text-blue-400">
                <ArrowDown className="w-4 h-4" />
              </div>
              <div>
                <div className="text-[10px] text-slate-400 font-semibold uppercase">Low</div>
                <div className="text-sm font-bold text-white">
                  {formatTemp(todayMinC, tempUnit)}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Weather Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {/* Wind Speed */}
          <div className="bg-slate-900/60 border border-slate-800 p-3.5 rounded-2xl flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-400">
              <Wind className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-slate-400 font-medium">Wind Speed</div>
              <div className="text-sm font-bold text-white">
                {formatSpeed(current.windSpeed, speedUnit)}
              </div>
              <div className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                <Navigation
                  className="w-2.5 h-2.5 text-sky-400 inline"
                  style={{ transform: `rotate(${current.windDirection}deg)` }}
                />
                <span>{getWindDirectionLabel(current.windDirection)}</span>
              </div>
            </div>
          </div>

          {/* Humidity */}
          <div className="bg-slate-900/60 border border-slate-800 p-3.5 rounded-2xl flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-teal-500/10 text-teal-400">
              <Droplets className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-slate-400 font-medium">Humidity</div>
              <div className="text-sm font-bold text-white">
                {Math.round(current.relativeHumidity)}%
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">
                {current.relativeHumidity > 70 ? 'High Moisture' : 'Comfortable'}
              </div>
            </div>
          </div>

          {/* UV Index */}
          <div className="bg-slate-900/60 border border-slate-800 p-3.5 rounded-2xl flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400">
              <Sun className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-slate-400 font-medium">UV Index</div>
              <div className="text-sm font-bold text-white">
                {(current.uvIndex ?? 0).toFixed(1)}
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">
                {(current.uvIndex ?? 0) >= 6
                  ? 'High'
                  : (current.uvIndex ?? 0) >= 3
                  ? 'Moderate'
                  : 'Low'}
              </div>
            </div>
          </div>

          {/* Pressure */}
          <div className="bg-slate-900/60 border border-slate-800 p-3.5 rounded-2xl flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400">
              <Gauge className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-slate-400 font-medium">Pressure</div>
              <div className="text-sm font-bold text-white">
                {Math.round(current.pressureMsl)} hPa
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">Sea Level</div>
            </div>
          </div>
        </div>

        {/* Sunrise & Sunset Sub-bar */}
        <div className="flex items-center justify-between bg-slate-900/40 border border-slate-800/80 px-4 py-2.5 rounded-2xl text-xs text-slate-300">
          <div className="flex items-center gap-2">
            <Sunrise className="w-4 h-4 text-amber-400" />
            <span>
              Sunrise: <strong className="text-white">{formatTimeOnly(sunriseISO)}</strong>
            </span>
          </div>

          <div className="h-4 w-px bg-slate-700" />

          <div className="flex items-center gap-2">
            <Sunset className="w-4 h-4 text-orange-400" />
            <span>
              Sunset: <strong className="text-white">{formatTimeOnly(sunsetISO)}</strong>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
