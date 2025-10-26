import { NextResponse } from 'next/server';
import { cache } from '@/lib/cache';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const lat = url.searchParams.get('lat');
  const lon = url.searchParams.get('lon');
  const days = url.searchParams.get('days') || '7';

  if (!lat || !lon) {
    return NextResponse.json(
      { error: 'lat and lon parameters are required' },
      { status: 400 }
    );
  }

  // Check cache
  const cacheKey = `weather:${lat}:${lon}:${days}`;
  const cached = cache.get(cacheKey);
  if (cached) {
    return NextResponse.json(cached);
  }

  try {
    const openMeteoUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,relative_humidity_2m_mean,wind_speed_10m_max&timezone=auto&forecast_days=${days}`;

    const response = await fetch(openMeteoUrl);
    
    if (!response.ok) {
      return NextResponse.json(
        { error: 'Failed to fetch weather data from Open-Meteo' },
        { status: 502 }
      );
    }

    const data = await response.json();
    
    // Format the response
    const formatted = {
      latitude: data.latitude,
      longitude: data.longitude,
      timezone: data.timezone,
      daily: data.daily.time.map((date: string, i: number) => ({
        date,
        temp_max: data.daily.temperature_2m_max[i],
        temp_min: data.daily.temperature_2m_min[i],
        precipitation: data.daily.precipitation_sum[i],
        humidity: data.daily.relative_humidity_2m_mean?.[i] || null,
        wind_speed: data.daily.wind_speed_10m_max?.[i] || null
      }))
    };

    // Cache for 30 minutes
    cache.set(cacheKey, formatted, 30 * 60);

    return NextResponse.json(formatted);
  } catch (error) {
    console.error('Weather API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

