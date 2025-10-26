export interface PriceData {
  date: string;
  price: number;
}

export interface MarketForecast {
  current: { price: number; date: string };
  forecast30d: { price: number; confidence: 'high' | 'medium' | 'low' };
  trend: 'bullish' | 'bearish' | 'stable';
  recommendation: 'SELL' | 'HOLD' | 'WAIT';
  reasoning: string;
  optimalSellingWindow: { start: string; end: string };
}

export function calculateMovingAverage(prices: number[], window: number): number[] {
  const result: number[] = [];
  
  for (let i = 0; i < prices.length; i++) {
    if (i < window - 1) {
      result.push(prices[i]);
    } else {
      const sum = prices.slice(i - window + 1, i + 1).reduce((a, b) => a + b, 0);
      result.push(sum / window);
    }
  }
  
  return result;
}

export function identifyTrend(prices: PriceData[]): 'bullish' | 'bearish' | 'stable' {
  if (prices.length < 2) return 'stable';
  
  // Simple linear regression slope
  const n = prices.length;
  const xValues = Array.from({ length: n }, (_, i) => i);
  const yValues = prices.map(p => p.price);
  
  const sumX = xValues.reduce((a, b) => a + b, 0);
  const sumY = yValues.reduce((a, b) => a + b, 0);
  const sumXY = xValues.reduce((sum, x, i) => sum + x * yValues[i], 0);
  const sumX2 = xValues.reduce((sum, x) => sum + x * x, 0);
  
  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
  
  // Determine trend based on slope
  const avgPrice = sumY / n;
  const slopePercent = (slope / avgPrice) * 100;
  
  if (slopePercent > 0.5) return 'bullish';
  if (slopePercent < -0.5) return 'bearish';
  return 'stable';
}

export function getSeasonalMultiplier(month: number, commodity: string): number {
  // Simplified seasonal patterns (1.0 = average)
  const patterns: Record<string, number[]> = {
    mustard: [1.1, 1.15, 1.2, 1.1, 0.95, 0.9, 0.85, 0.9, 0.95, 1.0, 1.05, 1.1],
    soybean: [0.95, 0.9, 0.9, 0.95, 1.0, 1.05, 1.1, 1.15, 1.2, 1.15, 1.05, 1.0],
    groundnut: [1.0, 1.05, 1.1, 1.15, 1.2, 1.15, 1.05, 0.95, 0.9, 0.9, 0.95, 1.0]
  };
  
  const pattern = patterns[commodity.toLowerCase()] || Array(12).fill(1.0);
  return pattern[month];
}

export function assessSupplyShock(currentSupply: number, avgSupply: number): number {
  const ratio = currentSupply / avgSupply;
  
  if (ratio > 1.2) {
    // Bumper crop - prices down
    return 0.85;
  } else if (ratio < 0.8) {
    // Shortage - prices up
    return 1.20;
  }
  
  return 1.0; // Normal
}

export function calculateOptimalSellingWindow(
  forecast: number[],
  dates: string[]
): { start: string; end: string } {
  // Find the period with highest average price
  const windowSize = 7; // 7-day window
  let maxAvg = 0;
  let maxIndex = 0;
  
  for (let i = 0; i <= forecast.length - windowSize; i++) {
    const avg = forecast.slice(i, i + windowSize).reduce((a, b) => a + b, 0) / windowSize;
    if (avg > maxAvg) {
      maxAvg = avg;
      maxIndex = i;
    }
  }
  
  return {
    start: dates[maxIndex] || dates[0],
    end: dates[Math.min(maxIndex + windowSize - 1, dates.length - 1)] || dates[dates.length - 1]
  };
}

export function generateForecast(
  historicalPrices: PriceData[],
  commodity: string,
  currentSupply: number = 1000,
  avgSupply: number = 1000
): MarketForecast {
  const prices = historicalPrices.map(p => p.price);
  const ma30 = calculateMovingAverage(prices, 30);
  const trend = identifyTrend(historicalPrices);
  
  // Get current month for seasonal adjustment
  const currentMonth = new Date().getMonth();
  const seasonalFactor = getSeasonalMultiplier(currentMonth, commodity);
  const supplyImpact = assessSupplyShock(currentSupply, avgSupply);
  
  // Calculate 30-day forecast
  const currentPrice = prices[prices.length - 1];
  const trendPrice = ma30[ma30.length - 1] || currentPrice;
  const forecast30d = trendPrice * seasonalFactor * supplyImpact;
  
  // Determine confidence based on price volatility
  const volatility = calculateVolatility(prices.slice(-30));
  let confidence: 'high' | 'medium' | 'low' = 'medium';
  if (volatility < 5) confidence = 'high';
  if (volatility > 15) confidence = 'low';
  
  // Generate recommendation
  let recommendation: 'SELL' | 'HOLD' | 'WAIT' = 'HOLD';
  let reasoning = '';
  
  const priceChange = ((forecast30d - currentPrice) / currentPrice) * 100;
  
  if (priceChange > 5) {
    recommendation = 'WAIT';
    reasoning = `Prices expected to rise by ${priceChange.toFixed(1)}% in next 30 days. Wait for better rates.`;
  } else if (priceChange < -5) {
    recommendation = 'SELL';
    reasoning = `Prices expected to fall by ${Math.abs(priceChange).toFixed(1)}%. Sell now to avoid losses.`;
  } else {
    recommendation = 'HOLD';
    reasoning = `Prices stable. Monitor market for next few days.`;
  }
  
  // Calculate optimal selling window
  const futureDates = Array.from({ length: 30 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return d.toISOString().split('T')[0];
  });
  
  const futureForecasts = futureDates.map((_, i) => {
    const dayFactor = 1 + (Math.sin(i / 5) * 0.02); // Small daily variation
    return forecast30d * dayFactor;
  });
  
  const optimalWindow = calculateOptimalSellingWindow(futureForecasts, futureDates);
  
  return {
    current: {
      price: currentPrice,
      date: historicalPrices[historicalPrices.length - 1].date
    },
    forecast30d: {
      price: Math.round(forecast30d),
      confidence
    },
    trend,
    recommendation,
    reasoning,
    optimalSellingWindow: optimalWindow
  };
}

function calculateVolatility(prices: number[]): number {
  const mean = prices.reduce((a, b) => a + b, 0) / prices.length;
  const variance = prices.reduce((sum, price) => sum + Math.pow(price - mean, 2), 0) / prices.length;
  const stdDev = Math.sqrt(variance);
  return (stdDev / mean) * 100; // Coefficient of variation
}

