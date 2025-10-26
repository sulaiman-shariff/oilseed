import { NextResponse } from 'next/server';
import { readJSON } from '@/lib/storage';

export async function GET() {
  try {
    const testimonials = readJSON<any[]>('testimonials.json');
    return NextResponse.json(testimonials);
  } catch (error) {
    console.error('Testimonials API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

