import { CityResult, CurrentWeather, DailyForecast, FullWeatherData, HourlyForecast, SpeedUnit, TempUnit } from '../types';

export async function searchCities(query: string): Promise<CityResult[]> {
  const trimmed = query.trim();
  if (!trimmed || trimmed.length < 2) return [];

  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
    trimmed
  )}&count=10&language=en&format=json`;

  try {
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Geocoding error: ${res.statusText}`);
    }
    const data = await res.json();
    return data.results || [];
  } catch (err) {
    console.error('Error searching cities:', err);
    return [];
  }
}

export async function getCityByCoordinates(lat: number, lon: number): Promise<CityResult> {
  // Use reverse geocoding API or bigdatacloud open api or fallback
  try {
    const res = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`
    );
    if (res.ok) {
      const data = await res.json();
      const cityName = data.city || data.locality || data.principalSubdivision || 'My Location';
      const countryName = data.countryName || '';
      return {
        id: Math.floor(lat * 1000 + lon),
        name: cityName,
        latitude: lat,
        longitude: lon,
        country: countryName,
        admin1: data.principalSubdivision,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'auto',
      };
    }
  } catch (e) {
    console.warn('Reverse geocoding failed, falling back to default city name', e);
  }

  return {
    id: Math.floor(lat * 1000 + lon),
    name: `${lat.toFixed(2)}°, ${lon.toFixed(2)}°`,
    latitude: lat,
    longitude: lon,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'auto',
  };
}

export async function fetchWeatherData(city: CityResult): Promise<FullWeatherData> {
  const { latitude, longitude } = city;

  const url = new URL('https://api.open-meteo.com/v1/forecast');
  url.searchParams.append('latitude', latitude.toString());
  url.searchParams.append('longitude', longitude.toString());
  url.searchParams.append(
    'current',
    'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,showers,snowfall,weather_code,cloud_cover,pressure_msl,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m'
  );
  url.searchParams.append(
    'hourly',
    'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation_probability,precipitation,weather_code,wind_speed_10m,uv_index'
  );
  url.searchParams.append(
    'daily',
    'weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,uv_index_max,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max'
  );
  url.searchParams.append('timezone', city.timezone || 'auto');

  const res = await fetch(url.toString());
  if (!res.ok) {
    throw new Error(`Weather fetch failed: ${res.statusText}`);
  }

  const data = await res.json();

  const currentRaw = data.current || {};
  const hourlyRaw = data.hourly || {};
  const dailyRaw = data.daily || {};

  // Extract UV Index for current from hourly closest hour if missing
  let currentUv = 0;
  if (hourlyRaw.uv_index && Array.isArray(hourlyRaw.uv_index) && hourlyRaw.uv_index.length > 0) {
    const nowISO = currentRaw.time;
    const hourIdx = hourlyRaw.time ? hourlyRaw.time.findIndex((t: string) => t.startsWith(nowISO.slice(0, 13))) : 0;
    currentUv = hourIdx >= 0 ? hourlyRaw.uv_index[hourIdx] : hourlyRaw.uv_index[0];
  }

  const current: CurrentWeather = {
    time: currentRaw.time || new Date().toISOString(),
    temperature: currentRaw.temperature_2m ?? 0,
    apparentTemperature: currentRaw.apparent_temperature ?? currentRaw.temperature_2m ?? 0,
    relativeHumidity: currentRaw.relative_humidity_2m ?? 0,
    isDay: currentRaw.is_day === 1,
    precipitation: currentRaw.precipitation ?? 0,
    rain: currentRaw.rain ?? 0,
    showers: currentRaw.showers ?? 0,
    snowfall: currentRaw.snowfall ?? 0,
    weatherCode: currentRaw.weather_code ?? 0,
    cloudCover: currentRaw.cloud_cover ?? 0,
    pressureMsl: currentRaw.pressure_msl ?? currentRaw.surface_pressure ?? 1013,
    surfacePressure: currentRaw.surface_pressure ?? 1013,
    windSpeed: currentRaw.wind_speed_10m ?? 0,
    windDirection: currentRaw.wind_direction_10m ?? 0,
    windGusts: currentRaw.wind_gusts_10m ?? 0,
    uvIndex: currentUv,
  };

  const hourly: HourlyForecast = {
    time: hourlyRaw.time || [],
    temperature2m: hourlyRaw.temperature_2m || [],
    apparentTemperature: hourlyRaw.apparent_temperature || [],
    relativeHumidity2m: hourlyRaw.relative_humidity_2m || [],
    precipitationProbability: hourlyRaw.precipitation_probability || [],
    precipitation: hourlyRaw.precipitation || [],
    weatherCode: hourlyRaw.weather_code || [],
    windSpeed10m: hourlyRaw.wind_speed_10m || [],
    uvIndex: hourlyRaw.uv_index || [],
  };

  const daily: DailyForecast = {
    time: dailyRaw.time || [],
    weatherCode: dailyRaw.weather_code || [],
    temperature2mMax: dailyRaw.temperature_2m_max || [],
    temperature2mMin: dailyRaw.temperature_2m_min || [],
    apparentTemperatureMax: dailyRaw.apparent_temperature_max || [],
    apparentTemperatureMin: dailyRaw.apparent_temperature_min || [],
    sunrise: dailyRaw.sunrise || [],
    sunset: dailyRaw.sunset || [],
    uvIndexMax: dailyRaw.uv_index_max || [],
    precipitationSum: dailyRaw.precipitation_sum || [],
    precipitationProbabilityMax: dailyRaw.precipitation_probability_max || [],
    windSpeed10mMax: dailyRaw.wind_speed_10m_max || [],
    windGusts10mMax: dailyRaw.wind_gusts_10m_max || [],
  };

  return {
    city,
    current,
    hourly,
    daily,
    timezone: data.timezone || city.timezone,
  };
}

// Unit Helpers
export function celsiusToFahrenheit(c: number): number {
  return Math.round((c * 9) / 5 + 32);
}

export function formatTemp(tempC: number, unit: TempUnit): string {
  if (unit === 'F') {
    return `${celsiusToFahrenheit(tempC)}°F`;
  }
  return `${Math.round(tempC)}°C`;
}

export function kmhToMph(kmh: number): number {
  return Math.round(kmh * 0.621371);
}

export function formatSpeed(speedKmh: number, unit: SpeedUnit): string {
  if (unit === 'mph') {
    return `${kmhToMph(speedKmh)} mph`;
  }
  return `${Math.round(speedKmh)} km/h`;
}

export function getWindDirectionLabel(degree: number): string {
  const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const index = Math.round(degree / 22.5) % 16;
  return directions[index];
}
