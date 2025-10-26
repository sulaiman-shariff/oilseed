import { NextResponse } from 'next/server';
import { cache } from '@/lib/cache';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { bbox, start, end } = body;

    if (!bbox || !Array.isArray(bbox) || bbox.length !== 4) {
      return NextResponse.json(
        { error: 'bbox must be an array of 4 coordinates [minx, miny, maxx, maxy]' },
        { status: 400 }
      );
    }

    // Check cache
    const cacheKey = `stac:${bbox.join(',')}:${start}:${end}`;
    const cached = cache.get(cacheKey);
    if (cached) {
      return NextResponse.json(cached);
    }

    const stacUrl = process.env.EARTH_SEARCH_URL || 'https://earth-search.aws.element84.com/v1/search';
    
    const stacBody = {
      collections: ['sentinel-2-l2a'],
      bbox,
      datetime: `${start || '2024-01-01'}/${end || new Date().toISOString()}`,
      limit: 20,
      query: {
        'eo:cloud_cover': {
          lt: 30 // Less than 30% cloud cover
        }
      }
    };

    const response = await fetch(stacUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(stacBody)
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: 'STAC search failed' },
        { status: 502 }
      );
    }

    const data = await response.json();

    // Extract relevant information
    const items = (data.features || []).map((feature: any) => {
      const thumbnail = feature.assets?.thumbnail?.href || 
                       feature.assets?.visual?.href ||
                       feature.assets?.preview?.href ||
                       null;
      
      return {
        id: feature.id,
        datetime: feature.properties?.datetime,
        cloudCover: feature.properties?.['eo:cloud_cover'] || 0,
        thumbUrl: thumbnail,
        bbox: feature.bbox,
        assets: {
          thumbnail: feature.assets?.thumbnail?.href,
          visual: feature.assets?.visual?.href,
          red: feature.assets?.red?.href,
          green: feature.assets?.green?.href,
          blue: feature.assets?.blue?.href,
          nir: feature.assets?.nir?.href
        }
      };
    });

    const result = {
      count: items.length,
      items
    };

    // Cache for 6 hours
    cache.set(cacheKey, result, 6 * 60 * 60);

    return NextResponse.json(result);
  } catch (error) {
    console.error('Satellite search error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

