import { NextResponse } from 'next/server';
import { readJSON } from '@/lib/storage';
import { generateForecast, PriceData } from '@/lib/marketAnalysis';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const commodity = url.searchParams.get('commodity');
  const mandi = url.searchParams.get('mandi');
  const days = parseInt(url.searchParams.get('days') || '30');
  const forecast = url.searchParams.get('forecast') === 'true';

  if (!commodity) {
    return NextResponse.json(
      { error: 'commodity parameter is required' },
      { status: 400 }
    );
  }

  try {
    const marketData = readJSON<Record<string, any[]>>('market.json');
    
    let prices = marketData[commodity.toLowerCase()] || [];
    
    // Filter by mandi if specified
    if (mandi) {
      prices = prices.filter((p: any) => p.mandi === mandi);
    }

    // Get last N days
    prices = prices.slice(-days);

    // Convert to PriceData format
    const priceData: PriceData[] = prices.map((p: any) => ({
      date: p.date,
      price: p.price
    }));

    if (forecast && priceData.length > 0) {
      // Generate forecast
      const forecastResult = generateForecast(
        priceData,
        commodity,
        1000, // Mock current supply
        1000  // Mock average supply
      );

      // Get nearby mandis with prices
      const latestDate = priceData[priceData.length - 1].date;
      const nearbyMandis = (marketData[commodity.toLowerCase()] || [])
        .filter((p: any) => p.date === latestDate)
        .map((p: any) => ({
          name: p.mandi,
          price: p.price,
          distance: Math.floor(Math.random() * 50) + 10 // Mock distance
        }))
        .sort((a: any, b: any) => a.distance - b.distance)
        .slice(0, 3);

      return NextResponse.json({
        prices: priceData,
        forecast: forecastResult,
        nearbyMandis
      });
    }

    return NextResponse.json({
      prices: priceData
    });
  } catch (error) {
    console.error('Market API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

