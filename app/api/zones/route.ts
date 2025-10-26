import { NextResponse } from 'next/server';
import { readJSON } from '@/lib/storage';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const zone = url.searchParams.get('zone');

  if (!zone) {
    return NextResponse.json(
      { error: 'zone parameter is required' },
      { status: 400 }
    );
  }

  try {
    const fields = readJSON<any[]>('fields.json');
    
    // Filter fields by district/zone
    const zoneFields = fields.filter(f => 
      f.district.toLowerCase() === zone.toLowerCase()
    );

    if (zoneFields.length === 0) {
      return NextResponse.json({
        zone,
        totalFields: 0,
        totalArea: 0,
        avgYield: 0,
        healthDistribution: { good: 0, moderate: 0, poor: 0 },
        topCommodities: [],
        fields: []
      });
    }

    // Calculate total area
    const totalArea = zoneFields.reduce((sum, f) => sum + (f.area || 0), 0);

    // Mock yield predictions for aggregation
    const BASE_YIELDS = {
      mustard: 1200,
      soybean: 1800,
      groundnut: 2200
    };

    const fieldsWithYield = zoneFields.map(f => {
      const baseYield = BASE_YIELDS[f.variety as keyof typeof BASE_YIELDS] || 1500;
      const predictedYield = baseYield * (0.7 + Math.random() * 0.3); // 70-100% of base
      const health = predictedYield / baseYield;
      
      return {
        ...f,
        predictedYield: Math.round(predictedYield),
        health: health > 0.85 ? 'good' : health > 0.7 ? 'moderate' : 'poor',
        healthScore: Math.round(health * 100)
      };
    });

    // Calculate average yield
    const avgYield = Math.round(
      fieldsWithYield.reduce((sum, f) => sum + f.predictedYield, 0) / fieldsWithYield.length
    );

    // Health distribution
    const healthDistribution = {
      good: fieldsWithYield.filter(f => f.health === 'good').length,
      moderate: fieldsWithYield.filter(f => f.health === 'moderate').length,
      poor: fieldsWithYield.filter(f => f.health === 'poor').length
    };

    // Top commodities by area
    const commodityArea: Record<string, number> = {};
    zoneFields.forEach(f => {
      commodityArea[f.variety] = (commodityArea[f.variety] || 0) + (f.area || 0);
    });

    const topCommodities = Object.entries(commodityArea)
      .map(([commodity, area]) => ({ commodity, area: Number(area.toFixed(2)) }))
      .sort((a, b) => b.area - a.area)
      .slice(0, 3);

    return NextResponse.json({
      zone,
      totalFields: zoneFields.length,
      totalArea: Number(totalArea.toFixed(2)),
      avgYield,
      healthDistribution,
      topCommodities,
      fields: fieldsWithYield
    });
  } catch (error) {
    console.error('Zones API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

