import React, { useState, useEffect, useCallback } from 'react';
import { Loader2, RefreshCw, AlertCircle, Compass, CloudSun, MapPin } from 'lucide-react';
import { CityResult, FullWeatherData, SpeedUnit, TempUnit } from './types';
import { fetchWeatherData, getCityByCoordinates } from './utils/weatherApi';
import { Header } from './components/Header';
import { SearchBar } from './components/SearchBar';
import { CurrentWeatherCard } from './components/CurrentWeatherCard';
import { RecommendationsCard } from './components/RecommendationsCard';
import { HourlyForecastChart } from './components/HourlyForecastChart';
import { DailyForecastList } from './components/DailyForecastList';
import { WeatherDetailsGrid } from './components/WeatherDetailsGrid';
import { CityNotFound } from './components/CityNotFound';

// Default city: London
const DEFAULT_CITY: CityResult = {
  id: 2643743,
  name: 'London',
  latitude: 51.5085,
  longitude: -0.1257,
  country: 'United Kingdom',
  timezone: 'Europe/London',
};

export default function App() {
  const [selectedCity, setSelectedCity] = useState<CityResult>(DEFAULT_CITY);
  const [weatherData, setWeatherData] = useState<FullWeatherData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isLoadingLocation, setIsLoadingLocation] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isNotFound, setIsNotFound] = useState<boolean>(false);

  // Units
  const [tempUnit, setTempUnit] = useState<TempUnit>('C');
  const [speedUnit, setSpeedUnit] = useState<SpeedUnit>('kmh');

  // Load saved units from localStorage
  useEffect(() => {
    try {
      const savedTemp = localStorage.getItem('weather_temp_unit') as TempUnit;
      if (savedTemp === 'C' || savedTemp === 'F') setTempUnit(savedTemp);

      const savedSpeed = localStorage.getItem('weather_speed_unit') as SpeedUnit;
      if (savedSpeed === 'kmh' || savedSpeed === 'mph') setSpeedUnit(savedSpeed);
    } catch (e) {
      console.warn('Failed to load unit preferences:', e);
    }
  }, []);

  const handleToggleTempUnit = (unit: TempUnit) => {
    setTempUnit(unit);
    try {
      localStorage.setItem('weather_temp_unit', unit);
    } catch (e) {
      console.warn('Failed to save temp unit preference:', e);
    }
  };

  const handleToggleSpeedUnit = (unit: SpeedUnit) => {
    setSpeedUnit(unit);
    try {
      localStorage.setItem('weather_speed_unit', unit);
    } catch (e) {
      console.warn('Failed to save speed unit preference:', e);
    }
  };

  // Load Weather Data
  const loadWeather = useCallback(async (city: CityResult) => {
    setIsLoading(true);
    setErrorMsg(null);
    setIsNotFound(false);

    try {
      const data = await fetchWeatherData(city);
      setWeatherData(data);
      setSelectedCity(city);
    } catch (err: any) {
      console.error('Failed to load weather:', err);
      setIsNotFound(true);
      setErrorMsg('City not found.');
      setWeatherData(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initial load or geolocation
  useEffect(() => {
    loadWeather(DEFAULT_CITY);
  }, [loadWeather]);

  // Handle Current Location Geolocation
  const handleSelectCurrentLocation = () => {
    if (!navigator.geolocation) {
      setErrorMsg('Geolocation is not supported by your browser.');
      return;
    }

    setIsLoadingLocation(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const lat = position.coords.latitude;
          const lon = position.coords.longitude;
          const cityLoc = await getCityByCoordinates(lat, lon);
          await loadWeather(cityLoc);
        } catch (e) {
          console.error('Error fetching location weather:', e);
          setErrorMsg('Failed to determine location weather.');
        } finally {
          setIsLoadingLocation(false);
        }
      },
      (geoErr) => {
        console.warn('Geolocation denied or failed:', geoErr);
        setIsLoadingLocation(false);
        alert('Could not retrieve location. Please grant location permissions or search for your city manually.');
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-sky-500 selection:text-white flex flex-col">
      {/* Header */}
      <Header
        tempUnit={tempUnit}
        speedUnit={speedUnit}
        onToggleTempUnit={handleToggleTempUnit}
        onToggleSpeedUnit={handleToggleSpeedUnit}
        onRefresh={() => loadWeather(selectedCity)}
        isRefreshing={isLoading}
        cityName={weatherData?.city.name}
        countryName={weatherData?.city.country}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-8 py-8 space-y-8">
        {/* Search Bar Section */}
        <section>
          <SearchBar
            onSelectCity={loadWeather}
            onSelectCurrentLocation={handleSelectCurrentLocation}
            isLoadingLocation={isLoadingLocation}
            selectedCityId={selectedCity?.id}
          />
        </section>

        {/* Loading Skeleton / State */}
        {isLoading && !weatherData && (
          <div className="flex flex-col items-center justify-center py-20 space-y-4">
            <Loader2 className="w-12 h-12 text-sky-400 animate-spin" />
            <p className="text-slate-400 text-sm font-medium animate-pulse">
              Fetching live atmospheric data...
            </p>
          </div>
        )}

        {/* City Not Found / Error State */}
        {(isNotFound || (errorMsg && !weatherData)) && !isLoading && (
          <CityNotFound
            searchedName={selectedCity?.name}
            onResetSearch={() => loadWeather(DEFAULT_CITY)}
            onSelectCity={loadWeather}
            onSelectCurrentLocation={handleSelectCurrentLocation}
          />
        )}

        {/* Main Weather Intelligence View */}
        {weatherData && !isNotFound && (
          <div className="space-y-8">
            {/* Top Grid: Current Weather Highlights + Recommendations */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Current Weather Card */}
              <div className="lg:col-span-7">
                <CurrentWeatherCard
                  data={weatherData}
                  tempUnit={tempUnit}
                  speedUnit={speedUnit}
                />
              </div>

              {/* Recommendations Card */}
              <div className="lg:col-span-5 h-full">
                <RecommendationsCard data={weatherData} />
              </div>
            </div>

            {/* 24-Hour Hourly Forecast Chart */}
            <section>
              <HourlyForecastChart
                data={weatherData}
                tempUnit={tempUnit}
                speedUnit={speedUnit}
              />
            </section>

            {/* 7-Day Daily Forecast List & Detailed Metrics Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* 7-Day Forecast */}
              <div className="lg:col-span-7">
                <DailyForecastList
                  data={weatherData}
                  tempUnit={tempUnit}
                  speedUnit={speedUnit}
                />
              </div>

              {/* Detailed Atmospheric Metrics */}
              <div className="lg:col-span-5">
                <WeatherDetailsGrid
                  data={weatherData}
                  tempUnit={tempUnit}
                  speedUnit={speedUnit}
                />
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-slate-900 bg-slate-950/80 py-6 px-4 text-center text-xs text-slate-500 mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CloudSun className="w-4 h-4 text-sky-400" />
            <span className="font-semibold text-slate-400">Weather Intelligence</span>
            <span>— Powered by Open-Meteo API</span>
          </div>

          <div className="text-slate-600">
            {weatherData?.current.time ? (
              <span>Last updated: {new Date(weatherData.current.time).toLocaleTimeString()}</span>
            ) : (
              <span>Real-time weather forecast</span>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}
