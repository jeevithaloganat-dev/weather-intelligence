import React, { useState } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { Clock, Thermometer, CloudRain, Wind, Sun } from 'lucide-react';
import { FullWeatherData, SpeedUnit, TempUnit } from '../types';
import { celsiusToFahrenheit, kmhToMph } from '../utils/weatherApi';
import { getWeatherInfo } from '../utils/weatherCodes';

interface HourlyForecastChartProps {
  data: FullWeatherData;
  tempUnit: TempUnit;
  speedUnit: SpeedUnit;
}

type ChartMetric = 'temperature' | 'precipitation' | 'wind' | 'uv';

export const HourlyForecastChart: React.FC<HourlyForecastChartProps> = ({
  data,
  tempUnit,
  speedUnit,
}) => {
  const [activeMetric, setActiveMetric] = useState<ChartMetric>('temperature');

  const hourly = data.hourly;

  // Format 24 hours data
  const chartData = (hourly.time || []).slice(0, 24).map((timeISO, index) => {
    const date = new Date(timeISO);
    const hourFormatted = date.toLocaleTimeString([], { hour: 'numeric', hour12: true });

    const rawTemp = hourly.temperature2m[index] ?? 0;
    const tempVal = tempUnit === 'F' ? celsiusToFahrenheit(rawTemp) : Math.round(rawTemp);

    const rainProb = hourly.precipitationProbability ? hourly.precipitationProbability[index] ?? 0 : 0;

    const rawWind = hourly.windSpeed10m ? hourly.windSpeed10m[index] ?? 0 : 0;
    const windVal = speedUnit === 'mph' ? kmhToMph(rawWind) : Math.round(rawWind);

    const uvVal = hourly.uvIndex ? Number((hourly.uvIndex[index] ?? 0).toFixed(1)) : 0;
    const weatherCode = hourly.weatherCode ? hourly.weatherCode[index] ?? 0 : 0;
    const weatherInfo = getWeatherInfo(weatherCode);

    return {
      time: hourFormatted,
      fullTime: date.toLocaleString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' }),
      temperature: tempVal,
      precipitation: rainProb,
      wind: windVal,
      uv: uvVal,
      weatherLabel: weatherInfo.label,
    };
  });

  const getMetricConfig = () => {
    switch (activeMetric) {
      case 'precipitation':
        return {
          key: 'precipitation',
          unit: '%',
          color: '#38bdf8', // sky-400
          gradientStart: 'rgba(56, 189, 248, 0.4)',
          gradientEnd: 'rgba(56, 189, 248, 0.0)',
          title: 'Rain Probability (%)',
          domain: [0, 100],
        };
      case 'wind':
        return {
          key: 'wind',
          unit: speedUnit === 'mph' ? 'mph' : 'km/h',
          color: '#818cf8', // indigo-400
          gradientStart: 'rgba(129, 140, 248, 0.4)',
          gradientEnd: 'rgba(129, 140, 248, 0.0)',
          title: `Wind Speed (${speedUnit === 'mph' ? 'mph' : 'km/h'})`,
          domain: ['auto', 'auto'],
        };
      case 'uv':
        return {
          key: 'uv',
          unit: 'UV',
          color: '#f59e0b', // amber-500
          gradientStart: 'rgba(245, 158, 11, 0.4)',
          gradientEnd: 'rgba(245, 158, 11, 0.0)',
          title: 'UV Index',
          domain: [0, 12],
        };
      case 'temperature':
      default:
        return {
          key: 'temperature',
          unit: `°${tempUnit}`,
          color: '#38bdf8', // sky-400
          gradientStart: 'rgba(56, 189, 248, 0.4)',
          gradientEnd: 'rgba(56, 189, 248, 0.0)',
          title: `Temperature (°${tempUnit})`,
          domain: ['auto', 'auto'],
        };
    }
  };

  const metricConfig = getMetricConfig();

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 lg:p-8 shadow-xl backdrop-blur-md">
      {/* Header & Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-sky-500/10 text-sky-400 border border-sky-500/20">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white tracking-tight">
              24-Hour Forecast
            </h3>
            <p className="text-xs text-slate-400">Hourly trend for the next day</p>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-800/80 p-1.5 rounded-2xl border border-slate-700/80 self-start sm:self-auto">
          <button
            onClick={() => setActiveMetric('temperature')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              activeMetric === 'temperature'
                ? 'bg-sky-500 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Thermometer className="w-3.5 h-3.5" />
            Temp
          </button>

          <button
            onClick={() => setActiveMetric('precipitation')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              activeMetric === 'precipitation'
                ? 'bg-sky-500 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <CloudRain className="w-3.5 h-3.5" />
            Rain
          </button>

          <button
            onClick={() => setActiveMetric('wind')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              activeMetric === 'wind'
                ? 'bg-sky-500 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Wind className="w-3.5 h-3.5" />
            Wind
          </button>

          <button
            onClick={() => setActiveMetric('uv')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              activeMetric === 'uv'
                ? 'bg-sky-500 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Sun className="w-3.5 h-3.5" />
            UV
          </button>
        </div>
      </div>

      {/* Chart Canvas */}
      <div className="h-64 sm:h-72 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="metricGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={metricConfig.color} stopOpacity={0.4} />
                <stop offset="95%" stopColor={metricConfig.color} stopOpacity={0.0} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} vertical={false} />

            <XAxis
              dataKey="time"
              stroke="#94a3b8"
              fontSize={11}
              tickLine={false}
              axisLine={{ stroke: '#334155' }}
            />

            <YAxis
              stroke="#94a3b8"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              domain={metricConfig.domain}
              unit={activeMetric === 'precipitation' ? '%' : ''}
            />

            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const item = payload[0].payload;
                  return (
                    <div className="bg-slate-900 border border-slate-700 p-3 rounded-xl shadow-xl text-xs space-y-1">
                      <div className="font-semibold text-slate-300">{item.fullTime}</div>
                      <div className="text-white font-bold flex items-center justify-between gap-4">
                        <span>{metricConfig.title}:</span>
                        <span className="text-sky-400 text-sm">
                          {payload[0].value} {metricConfig.unit}
                        </span>
                      </div>
                      <div className="text-slate-400 text-[11px] pt-1 border-t border-slate-800">
                        Condition: {item.weatherLabel}
                      </div>
                    </div>
                  );
                }
                return null;
              }}
            />

            <Area
              type="monotone"
              dataKey={metricConfig.key}
              stroke={metricConfig.color}
              strokeWidth={3}
              fillOpacity={1}
              fill="url(#metricGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
