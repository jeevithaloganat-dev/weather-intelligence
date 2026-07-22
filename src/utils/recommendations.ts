import { FullWeatherData, Recommendation } from '../types';
import { getWeatherInfo } from './weatherCodes';

export function generateRecommendations(data: FullWeatherData): Recommendation[] {
  const recommendations: Recommendation[] = [];
  const current = data.current;
  const temp = current.temperature;
  const weatherCode = current.weatherCode;
  const weatherInfo = getWeatherInfo(weatherCode);

  // Check today's daily precipitation sum and probability max
  const todayPrecipSum = data.daily.precipitationSum[0] ?? 0;
  const todayPrecipProbMax = data.daily.precipitationProbabilityMax[0] ?? 0;

  // 1. Umbrella Recommendation
  const isRainyNow = weatherInfo.isRainy || current.precipitation > 0 || current.rain > 0 || current.showers > 0;
  const rainExpected = todayPrecipSum > 0.5 || todayPrecipProbMax >= 40 || isRainyNow;

  if (rainExpected) {
    recommendations.push({
      id: 'umbrella',
      category: 'umbrella',
      title: 'Carry an Umbrella',
      description: isRainyNow
        ? 'Rain is currently falling. Be sure to keep an umbrella or raincoat handy.'
        : `Rain expected today (${todayPrecipProbMax}% chance, approx ${todayPrecipSum.toFixed(1)}mm). Don't forget your umbrella!`,
      severity: 'warning',
      icon: 'Umbrella',
    });
  } else {
    recommendations.push({
      id: 'umbrella-no',
      category: 'umbrella',
      title: 'No Umbrella Needed',
      description: 'Clear skies or minimal precipitation probability today. Leave the umbrella at home.',
      severity: 'positive',
      icon: 'Umbrella',
    });
  }

  // 2. Clothing Recommendation: Wear light clothes or carry a jacket
  if (temp >= 25) {
    recommendations.push({
      id: 'clothing-light',
      category: 'clothes',
      title: 'Wear Light Clothes',
      description: `Temperature is high (${Math.round(temp)}°C). Wear breathable, lightweight fabrics to stay cool.`,
      severity: 'info',
      icon: 'Shirt',
    });
  } else if (temp <= 15) {
    const isVeryCold = temp <= 5;
    recommendations.push({
      id: 'clothing-jacket',
      category: 'jacket',
      title: isVeryCold ? 'Wear Heavy Winter Coat' : 'Carry a Jacket',
      description: isVeryCold
        ? `Freezing temperatures (${Math.round(temp)}°C). Dress in warm thermal layers, gloves, and a heavy jacket.`
        : `Cool temperatures (${Math.round(temp)}°C). Bring a comfortable jacket or sweater.`,
      severity: isVeryCold ? 'urgent' : 'warning',
      icon: 'Coat',
    });
  } else {
    recommendations.push({
      id: 'clothing-moderate',
      category: 'clothes',
      title: 'Mild & Pleasant Weather',
      description: `Mild temperature (${Math.round(temp)}°C). Standard light jacket or long sleeves will work comfortably.`,
      severity: 'positive',
      icon: 'Shirt',
    });
  }

  // 3. Sun & UV Protection
  const uvIndex = current.uvIndex ?? (data.daily.uvIndexMax[0] || 0);
  if (uvIndex >= 6) {
    recommendations.push({
      id: 'uv-high',
      category: 'uv',
      title: 'High UV Index - Apply Sunscreen',
      description: `UV Index is high (${uvIndex.toFixed(1)}). Wear sunglasses, a wide-brim hat, and apply SPF 30+ sunscreen.`,
      severity: 'warning',
      icon: 'Sun',
    });
  } else if (uvIndex >= 3 && current.isDay) {
    recommendations.push({
      id: 'uv-moderate',
      category: 'uv',
      title: 'Moderate Sun Exposure',
      description: `UV Index is ${uvIndex.toFixed(1)}. Wear sunglasses if spending extended time outside.`,
      severity: 'info',
      icon: 'Sun',
    });
  }

  // 4. Wind Alert
  if (current.windSpeed >= 30 || current.windGusts >= 45) {
    recommendations.push({
      id: 'wind-alert',
      category: 'wind',
      title: 'Windy Conditions',
      description: `Strong winds up to ${Math.round(current.windSpeed)} km/h with gusts up to ${Math.round(current.windGusts)} km/h. Secure loose outdoor objects.`,
      severity: 'warning',
      icon: 'Wind',
    });
  }

  // 5. Snow & Frost Caution
  if (weatherInfo.isSnowy || temp <= 0) {
    recommendations.push({
      id: 'snow-caution',
      category: 'snow',
      title: 'Ice & Snow Caution',
      description: 'Slippery road conditions possible. Walk and drive with care in freezing weather.',
      severity: 'urgent',
      icon: 'Snowflake',
    });
  }

  // 6. Outdoor Activity Rating
  if (!rainExpected && temp >= 16 && temp <= 27 && current.windSpeed < 25) {
    recommendations.push({
      id: 'activity-great',
      category: 'activity',
      title: 'Great Day for Outdoor Activities',
      description: 'Weather conditions are ideal for walking, running, cycling, or outdoor sports.',
      severity: 'positive',
      icon: 'Activity',
    });
  }

  return recommendations;
}
