import { NextResponse } from 'next/server';
import { cache } from '@/lib/cache';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const lat = url.searchParams.get('lat');
  const lon = url.searchParams.get('lon');
  const start = url.searchParams.get('start');
  const end = url.searchParams.get('end');

  if (!lat || !lon || !start || !end) {
    return NextResponse.json(
      { error: 'lat, lon, start, and end parameters are required' },
      { status: 400 }
    );
  }

  // Check cache
  const cacheKey = `power:${lat}:${lon}:${start}:${end}`;
  const cached = cache.get(cacheKey);
  if (cached) {
    return NextResponse.json(cached);
  }

  try {
    // Format dates for NASA POWER API (YYYYMMDD)
    const startDate = start.replace(/-/g, '');
    const endDate = end.replace(/-/g, '');

    const nasaPowerUrl = `https://power.larc.nasa.gov/api/temporal/daily/point?parameters=ALLSKY_SFC_SW_DWN,T2M,PRECTOTCORR,RH2M&community=AG&longitude=${lon}&latitude=${lat}&start=${startDate}&end=${endDate}&format=JSON`;

    const response = await fetch(nasaPowerUrl);
    
    if (!response.ok) {
      return NextResponse.json(
        { error: 'Failed to fetch data from NASA POWER API' },
        { status: 502 }
      );
    }

    const data = await response.json();
    
    // Format the response for Chart.js
    const parameters = data.properties.parameter;
    const dates = Object.keys(parameters.ALLSKY_SFC_SW_DWN || {});
    
    const formatted = {
      latitude: data.geometry.coordinates[1],
      longitude: data.geometry.coordinates[0],
      data: dates.map(date => ({
        date: `${date.slice(0, 4)}-${date.slice(4, 6)}-${date.slice(6, 8)}`,
        solar_radiation: parameters.ALLSKY_SFC_SW_DWN?.[date] || null,
        temperature: parameters.T2M?.[date] || null,
        precipitation: parameters.PRECTOTCORR?.[date] || null,
        humidity: parameters.RH2M?.[date] || null
      }))
    };

    // Cache for 24 hours (historical data doesn't change)
    cache.set(cacheKey, formatted, 24 * 60 * 60);

    return NextResponse.json(formatted);
  } catch (error) {
    console.error('NASA POWER API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

