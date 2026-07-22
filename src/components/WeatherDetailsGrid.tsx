import React from 'react';
import {
  Droplets,
  Wind,
  Gauge,
  Sun,
  Cloud,
  Eye,
  Thermometer,
  Compass,
  ArrowUpRight,
} from 'lucide-react';
import { FullWeatherData, SpeedUnit, TempUnit } from '../types';
import { formatSpeed, formatTemp, getWindDirectionLabel } from '../utils/weatherApi';

interface WeatherDetailsGridProps {
  data: FullWeatherData;
  tempUnit: TempUnit;
  speedUnit: SpeedUnit;
}

export const WeatherDetailsGrid: React.FC<WeatherDetailsGridProps> = ({
  data,
  tempUnit,
  speedUnit,
}) => {
  const current = data.current;

  // Calculate approximate dew point: T - ((100 - RH) / 5)
  const dewPointC = current.temperature - (100 - current.relativeHumidity) / 5;

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 lg:p-8 shadow-xl backdrop-blur-md">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-sky-500/10 text-sky-400 border border-sky-500/20">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white tracking-tight">
              Detailed Weather Metrics
            </h3>
            <p className="text-xs text-slate-400">Comprehensive atmospheric indicators</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Humidity & Dew Point */}
        <div className="bg-slate-800/40 border border-slate-800 p-4 rounded-2xl flex items-start gap-3.5 hover:bg-slate-800/80 transition-all">
          <div className="p-3 rounded-xl bg-teal-500/10 text-teal-400 border border-teal-500/20">
            <Droplets className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <div className="text-xs text-slate-400 font-medium">Relative Humidity</div>
            <div className="text-2xl font-black text-white">
              {Math.round(current.relativeHumidity)}%
            </div>
            <p className="text-xs text-slate-400">
              Dew point is {formatTemp(dewPointC, tempUnit)}
            </p>
          </div>
        </div>

        {/* Wind Speed & Gusts */}
        <div className="bg-slate-800/40 border border-slate-800 p-4 rounded-2xl flex items-start gap-3.5 hover:bg-slate-800/80 transition-all">
          <div className="p-3 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
            <Wind className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <div className="text-xs text-slate-400 font-medium">Wind & Peak Gusts</div>
            <div className="text-2xl font-black text-white">
              {formatSpeed(current.windSpeed, speedUnit)}
            </div>
            <p className="text-xs text-slate-400">
              Gusts up to {formatSpeed(current.windGusts, speedUnit)} (
              {getWindDirectionLabel(current.windDirection)})
            </p>
          </div>
        </div>

        {/* Atmospheric Pressure */}
        <div className="bg-slate-800/40 border border-slate-800 p-4 rounded-2xl flex items-start gap-3.5 hover:bg-slate-800/80 transition-all">
          <div className="p-3 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
            <Gauge className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <div className="text-xs text-slate-400 font-medium">Atmospheric Pressure</div>
            <div className="text-2xl font-black text-white">
              {Math.round(current.pressureMsl)} hPa
            </div>
            <p className="text-xs text-slate-400">
              Surface pressure: {Math.round(current.surfacePressure)} hPa
            </p>
          </div>
        </div>

        {/* UV Index Max */}
        <div className="bg-slate-800/40 border border-slate-800 p-4 rounded-2xl flex items-start gap-3.5 hover:bg-slate-800/80 transition-all">
          <div className="p-3 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Sun className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <div className="text-xs text-slate-400 font-medium">UV Index Peak</div>
            <div className="text-2xl font-black text-white">
              {(data.daily.uvIndexMax[0] || current.uvIndex || 0).toFixed(1)}
            </div>
            <p className="text-xs text-slate-400">
              {(data.daily.uvIndexMax[0] || 0) >= 6
                ? 'Protection required'
                : 'Low to moderate risk'}
            </p>
          </div>
        </div>

        {/* Cloud Cover */}
        <div className="bg-slate-800/40 border border-slate-800 p-4 rounded-2xl flex items-start gap-3.5 hover:bg-slate-800/80 transition-all">
          <div className="p-3 rounded-xl bg-sky-500/10 text-sky-400 border border-sky-500/20">
            <Cloud className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <div className="text-xs text-slate-400 font-medium">Cloud Coverage</div>
            <div className="text-2xl font-black text-white">
              {Math.round(current.cloudCover)}%
            </div>
            <p className="text-xs text-slate-400">
              {current.cloudCover > 80
                ? 'Completely overcast'
                : current.cloudCover > 30
                ? 'Partly cloudy'
                : 'Clear sky'}
            </p>
          </div>
        </div>

        {/* Apparent Temperature */}
        <div className="bg-slate-800/40 border border-slate-800 p-4 rounded-2xl flex items-start gap-3.5 hover:bg-slate-800/80 transition-all">
          <div className="p-3 rounded-xl bg-red-500/10 text-red-400 border border-red-500/20">
            <Thermometer className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <div className="text-xs text-slate-400 font-medium">Apparent Feeling</div>
            <div className="text-2xl font-black text-white">
              {formatTemp(current.apparentTemperature, tempUnit)}
            </div>
            <p className="text-xs text-slate-400">
              Wind chill & humidity adjusted
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
