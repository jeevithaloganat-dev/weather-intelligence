export type TempUnit = 'C' | 'F';
export type SpeedUnit = 'kmh' | 'mph';

export interface WeatherUnits {
  temp: TempUnit;
  speed: SpeedUnit;
}

export interface CityResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  elevation?: number;
  feature_code?: string;
  country_code?: string;
  admin1?: string; // state/region
  admin2?: string;
  country?: string;
  population?: number;
  timezone: string;
}

export interface CurrentWeather {
  time: string;
  temperature: number;
  apparentTemperature: number;
  relativeHumidity: number;
  isDay: boolean;
  precipitation: number;
  rain: number;
  showers: number;
  snowfall: number;
  weatherCode: number;
  cloudCover: number;
  pressureMsl: number;
  surfacePressure: number;
  windSpeed: number;
  windDirection: number;
  windGusts: number;
  uvIndex?: number;
}

export interface HourlyForecast {
  time: string[];
  temperature2m: number[];
  apparentTemperature: number[];
  relativeHumidity2m: number[];
  precipitationProbability: number[];
  precipitation: number[];
  weatherCode: number[];
  windSpeed10m: number[];
  uvIndex: number[];
}

export interface DailyForecast {
  time: string[];
  weatherCode: number[];
  temperature2mMax: number[];
  temperature2mMin: number[];
  apparentTemperatureMax: number[];
  apparentTemperatureMin: number[];
  sunrise: string[];
  sunset: string[];
  uvIndexMax: number[];
  precipitationSum: number[];
  precipitationProbabilityMax: number[];
  windSpeed10mMax: number[];
  windGusts10mMax: number[];
}

export interface FullWeatherData {
  city: CityResult;
  current: CurrentWeather;
  hourly: HourlyForecast;
  daily: DailyForecast;
  timezone: string;
}

export interface Recommendation {
  id: string;
  category: 'umbrella' | 'jacket' | 'clothes' | 'uv' | 'wind' | 'snow' | 'activity';
  title: string;
  description: string;
  severity: 'info' | 'warning' | 'positive' | 'urgent';
  icon: string;
}
