/**
 * Weather — Open-Meteo.
 *
 * Chosen because it is genuinely free, needs no key, no signup and no
 * attribution beacon, and returns WMO weather codes which map cleanly onto the
 * environmental effects the scene renders. Coordinates come from the browser's
 * geolocation when granted, otherwise from the configured default.
 */

import { NextRequest } from 'next/server';

import { getSettings } from '../../_settings';
import type { WeatherData, WeatherKind } from '@/core/data/types';
import { cached, fail, fetchJson, ok } from '../_lib';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const SOURCE = 'Open-Meteo';

/**
 * WMO code → scene condition.
 *
 * The `kind` is what actually drives the room: rain spawns particles, fog
 * thickens the volumetrics, clear raises the key light. Grouping the 30-odd
 * WMO codes into six buckets keeps the environment logic simple and readable.
 */
const decode = (code: number): { kind: WeatherKind; description: string } => {
  if (code === 0) return { kind: 'clear', description: 'Clear sky' };
  if (code === 1) return { kind: 'clear', description: 'Mainly clear' };
  if (code === 2) return { kind: 'cloud', description: 'Partly cloudy' };
  if (code === 3) return { kind: 'cloud', description: 'Overcast' };
  if (code === 45 || code === 48) return { kind: 'fog', description: 'Fog' };
  if (code >= 51 && code <= 57) return { kind: 'rain', description: 'Drizzle' };
  if (code >= 61 && code <= 65) return { kind: 'rain', description: 'Rain' };
  if (code === 66 || code === 67) return { kind: 'rain', description: 'Freezing rain' };
  if (code >= 71 && code <= 77) return { kind: 'snow', description: 'Snow' };
  if (code >= 80 && code <= 82) return { kind: 'rain', description: 'Rain showers' };
  if (code === 85 || code === 86) return { kind: 'snow', description: 'Snow showers' };
  if (code >= 95) return { kind: 'storm', description: 'Thunderstorm' };
  return { kind: 'cloud', description: 'Unsettled' };
};

interface OpenMeteoResponse {
  latitude: number;
  longitude: number;
  timezone: string;
  current: {
    temperature_2m: number;
    apparent_temperature: number;
    relative_humidity_2m: number;
    precipitation: number;
    weather_code: number;
    cloud_cover: number;
    wind_speed_10m: number;
    wind_direction_10m: number;
    is_day: number;
  };
  hourly: { time: string[]; temperature_2m: number[]; precipitation_probability: number[] };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
  };
}

interface GeoResponse {
  results?: { name: string; admin1?: string; country?: string }[];
}

export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;
  const { settings } = await getSettings();
  const DEFAULT_LOCATION = settings.location;
  // The device's coordinates are used only when the person allowed it.
  const fromDevice = settings.location.useDevice && params.get('lat') && params.get('lon');
  const lat = Number(fromDevice ? params.get('lat') : DEFAULT_LOCATION.latitude);
  const lon = Number(fromDevice ? params.get('lon') : DEFAULT_LOCATION.longitude);
  const fahrenheit = settings.units.temperature === 'f';

  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    return fail('Invalid coordinates', SOURCE, 400);
  }

  const key = `weather:${lat.toFixed(2)}:${lon.toFixed(2)}:${fahrenheit ? 'f' : 'c'}`;

  try {
    const data = await cached<WeatherData>(key, 600, async () => {
      const url =
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
        '&current=temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m,is_day' +
        '&hourly=temperature_2m,precipitation_probability' +
        '&daily=weather_code,temperature_2m_max,temperature_2m_min' +
        '&timezone=auto&forecast_days=5' +
        (fahrenheit ? '&temperature_unit=fahrenheit&wind_speed_unit=mph' : '');

      const [forecast, geo] = await Promise.all([
        fetchJson<OpenMeteoResponse>(url),
        // Reverse geocoding is best-effort: a missing place name must not fail
        // the whole module.
        fetchJson<GeoResponse>(
          `https://geocoding-api.open-meteo.com/v1/search?latitude=${lat}&longitude=${lon}&count=1`,
        ).catch(() => ({ results: undefined }) as GeoResponse),
      ]);

      const current = forecast.current;
      const { kind, description } = decode(current.weather_code);

      const place =
        geo.results?.[0]?.name ??
        (Math.abs(lat - DEFAULT_LOCATION.latitude) < 0.5 &&
        Math.abs(lon - DEFAULT_LOCATION.longitude) < 0.5
          ? DEFAULT_LOCATION.label
          : `${lat.toFixed(2)}°, ${lon.toFixed(2)}°`);

      // Start the hourly window at the current hour rather than midnight.
      const nowIso = new Date().toISOString().slice(0, 13);
      let startIndex = forecast.hourly.time.findIndex((t) => t.slice(0, 13) >= nowIso);
      if (startIndex < 0) startIndex = 0;

      return {
        place,
        latitude: forecast.latitude,
        longitude: forecast.longitude,
        units: { temperature: fahrenheit ? 'f' : 'c', wind: fahrenheit ? 'mph' : 'km/h' },
        temperature: current.temperature_2m,
        apparent: current.apparent_temperature,
        humidity: current.relative_humidity_2m,
        windSpeed: current.wind_speed_10m,
        windDirection: current.wind_direction_10m,
        precipitation: current.precipitation,
        cloudCover: current.cloud_cover,
        isDay: current.is_day === 1,
        code: current.weather_code,
        kind,
        description,
        hourly: forecast.hourly.time.slice(startIndex, startIndex + 24).map((time, i) => ({
          time,
          temperature: forecast.hourly.temperature_2m[startIndex + i],
          precipitationChance: forecast.hourly.precipitation_probability[startIndex + i] ?? 0,
        })),
        daily: forecast.daily.time.map((date, i) => ({
          date,
          min: forecast.daily.temperature_2m_min[i],
          max: forecast.daily.temperature_2m_max[i],
          code: forecast.daily.weather_code[i],
          kind: decode(forecast.daily.weather_code[i]).kind,
        })),
      } satisfies WeatherData;
    });

    return ok(data, SOURCE);
  } catch (err) {
    return fail((err as Error).message, SOURCE);
  }
}
