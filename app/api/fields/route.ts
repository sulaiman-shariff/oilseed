import { NextResponse } from 'next/server';
import { readJSON, writeJSON } from '@/lib/storage';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const userId = url.searchParams.get('userId');

  try {
    let fields = readJSON<any[]>('fields.json');

    // Filter by userId if provided
    if (userId) {
      fields = fields.filter(f => f.userId === userId);
    }

    return NextResponse.json({ fields });
  } catch (error) {
    console.error('Fields GET error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { userId, name, variety, sowDate, area, polygon, state, district, lat, lon } = body;

    if (!userId || !name || !variety || !sowDate) {
      return NextResponse.json(
        { error: 'userId, name, variety, and sowDate are required' },
        { status: 400 }
      );
    }

    const fields = readJSON<any[]>('fields.json');

    // Generate new ID
    const maxId = fields.reduce((max, f) => Math.max(max, parseInt(f.id) || 0), 0);
    const newId = String(maxId + 1);

    const newField = {
      id: newId,
      userId,
      name,
      variety,
      sowDate,
      area: area || 5,
      polygon: polygon || null,
      state: state || 'Rajasthan',
      district: district || 'Jaipur',
      lat: lat || 26.9124,
      lon: lon || 75.7873,
      createdAt: new Date().toISOString()
    };

    fields.push(newField);
    writeJSON('fields.json', fields);

    return NextResponse.json({ field: newField }, { status: 201 });
  } catch (error) {
    console.error('Fields POST error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, ...updates } = body;

    if (!id) {
      return NextResponse.json(
        { error: 'id is required' },
        { status: 400 }
      );
    }

    const fields = readJSON<any[]>('fields.json');
    const index = fields.findIndex(f => f.id === id);

    if (index === -1) {
      return NextResponse.json(
        { error: 'Field not found' },
        { status: 404 }
      );
    }

    fields[index] = { ...fields[index], ...updates, updatedAt: new Date().toISOString() };
    writeJSON('fields.json', fields);

    return NextResponse.json({ field: fields[index] });
  } catch (error) {
    console.error('Fields PUT error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const url = new URL(request.url);
  const id = url.searchParams.get('id');

  if (!id) {
    return NextResponse.json(
      { error: 'id parameter is required' },
      { status: 400 }
    );
  }

  try {
    const fields = readJSON<any[]>('fields.json');
    const filteredFields = fields.filter(f => f.id !== id);

    if (filteredFields.length === fields.length) {
      return NextResponse.json(
        { error: 'Field not found' },
        { status: 404 }
      );
    }

    writeJSON('fields.json', filteredFields);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Fields DELETE error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

