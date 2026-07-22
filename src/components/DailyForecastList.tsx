import React from 'react';
import { Calendar, Umbrella, Wind, Sun, ArrowUp, ArrowDown } from 'lucide-react';
import { FullWeatherData, SpeedUnit, TempUnit } from '../types';
import { celsiusToFahrenheit, kmhToMph } from '../utils/weatherApi';
import { getWeatherInfo } from '../utils/weatherCodes';

interface DailyForecastListProps {
  data: FullWeatherData;
  tempUnit: TempUnit;
  speedUnit: SpeedUnit;
}

export const DailyForecastList: React.FC<DailyForecastListProps> = ({
  data,
  tempUnit,
  speedUnit,
}) => {
  const daily = data.daily;
  const daysCount = Math.min(7, daily.time ? daily.time.length : 0);

  // Calculate overall min and max for temperature bar visualization
  const allMaxTemps = daily.temperature2mMax.slice(0, 7);
  const allMinTemps = daily.temperature2mMin.slice(0, 7);

  const globalMax = Math.max(...allMaxTemps, 30);
  const globalMin = Math.min(...allMinTemps, 0);
  const globalRange = globalMax - globalMin || 1;

  const forecastDays = Array.from({ length: daysCount }).map((_, idx) => {
    const dateStr = daily.time[idx];
    const date = new Date(dateStr);

    const isToday = idx === 0;
    const dayName = isToday
      ? 'Today'
      : date.toLocaleDateString('en-US', { weekday: 'short' });
    const formattedDate = date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });

    const maxTempC = daily.temperature2mMax[idx] ?? 0;
    const minTempC = daily.temperature2mMin[idx] ?? 0;

    const maxTempDisp =
      tempUnit === 'F' ? celsiusToFahrenheit(maxTempC) : Math.round(maxTempC);
    const minTempDisp =
      tempUnit === 'F' ? celsiusToFahrenheit(minTempC) : Math.round(minTempC);

    const rainProb = daily.precipitationProbabilityMax
      ? daily.precipitationProbabilityMax[idx] ?? 0
      : 0;

    const windMaxRaw = daily.windSpeed10mMax ? daily.windSpeed10mMax[idx] ?? 0 : 0;
    const windMaxDisp =
      speedUnit === 'mph' ? kmhToMph(windMaxRaw) : Math.round(windMaxRaw);

    const weatherCode = daily.weatherCode[idx] ?? 0;
    const weatherInfo = getWeatherInfo(weatherCode);
    const IconComponent = weatherInfo.icon;

    // Bar positioning percentages
    const barLeft = Math.max(0, ((minTempC - globalMin) / globalRange) * 100);
    const barWidth = Math.max(10, ((maxTempC - minTempC) / globalRange) * 100);

    return {
      idx,
      isToday,
      dayName,
      formattedDate,
      maxTempDisp,
      minTempDisp,
      rainProb,
      windMaxDisp,
      weatherInfo,
      IconComponent,
      barLeft,
      barWidth,
    };
  });

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 lg:p-8 shadow-xl backdrop-blur-md">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-sky-500/10 text-sky-400 border border-sky-500/20">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white tracking-tight">
              7-Day Weather Outlook
            </h3>
            <p className="text-xs text-slate-400">Daily forecast and temperature trends</p>
          </div>
        </div>

        <span className="text-xs text-slate-400 font-medium hidden sm:inline">
          High / Low Range
        </span>
      </div>

      {/* Days List */}
      <div className="space-y-3">
        {forecastDays.map((day) => (
          <div
            key={`day-${day.idx}`}
            className={`flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 rounded-2xl border transition-all duration-300 hover:scale-[1.005] ${
              day.isToday
                ? 'bg-sky-500/10 border-sky-500/30 shadow-md shadow-sky-500/5'
                : 'bg-slate-800/40 border-slate-800 hover:bg-slate-800/80'
            }`}
          >
            {/* Day & Date + Weather Icon */}
            <div className="flex items-center gap-4 w-full sm:w-1/3">
              <div className="p-2.5 rounded-xl bg-slate-800 border border-slate-700/60 text-sky-400 shrink-0">
                <day.IconComponent className="w-6 h-6" />
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-white">{day.dayName}</span>
                  {day.isToday && (
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-sky-500 text-white px-2 py-0.5 rounded-full">
                      Today
                    </span>
                  )}
                </div>
                <div className="text-xs text-slate-400">{day.formattedDate}</div>
              </div>
            </div>

            {/* Condition Label & Rain Probability */}
            <div className="flex items-center gap-4 my-2 sm:my-0 w-full sm:w-1/3 justify-between sm:justify-start">
              <div className="text-xs font-medium text-slate-300 truncate max-w-[140px]">
                {day.weatherInfo.label}
              </div>

              {/* Rain Chance Pill */}
              <div className="flex items-center gap-1.5 text-xs text-sky-400 bg-sky-500/10 px-2.5 py-1 rounded-full border border-sky-500/20 shrink-0">
                <Umbrella className="w-3.5 h-3.5" />
                <span>{day.rainProb}%</span>
              </div>
            </div>

            {/* Temperature Range Bar & Min/Max */}
            <div className="flex items-center gap-3 w-full sm:w-1/3 justify-end">
              <span className="text-xs font-semibold text-slate-400 min-w-[32px] text-right">
                {day.minTempDisp}°
              </span>

              {/* Range Bar */}
              <div className="relative flex-1 h-2 bg-slate-800 rounded-full overflow-hidden max-w-[120px]">
                <div
                  className="absolute h-full rounded-full bg-gradient-to-r from-blue-400 via-sky-400 to-amber-400"
                  style={{
                    left: `${day.barLeft}%`,
                    width: `${day.barWidth}%`,
                  }}
                />
              </div>

              <span className="text-xs font-bold text-white min-w-[32px]">
                {day.maxTempDisp}°
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
