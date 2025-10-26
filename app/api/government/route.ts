import { NextResponse } from 'next/server';
import { readJSON } from '@/lib/storage';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const userId = url.searchParams.get('userId');

  if (!userId) {
    return NextResponse.json(
      { error: 'userId parameter is required' },
      { status: 400 }
    );
  }

  try {
    const schemes = readJSON<any[]>('schemes.json');
    
    // Mock PM-KISAN data
    const pmKisan = {
      status: 'Eligible',
      nextPayment: '₹2,000 on 15 Dec 2024',
      totalReceived: '₹10,000 (5 installments)',
      lastPayment: '₹2,000 on 15 Aug 2024'
    };

    // Mock Soil Health Card data
    const soilHealthCard = {
      lastUpdated: 'March 2024',
      downloadUrl: '/api/government/shc/download',
      nextTest: 'March 2027',
      status: 'Active'
    };

    // Mock enrolled schemes
    const enrolledSchemes = [
      {
        id: 'pmfby',
        name: 'Pradhan Mantri Fasal Bima Yojana',
        status: 'Enrolled',
        premium: '₹1,500',
        coverage: '₹50,000',
        season: 'Rabi 2024-25'
      },
      {
        id: 'nom',
        name: 'National Oilseeds Mission',
        status: 'Benefits Available',
        subsidy: '₹3,000/ha',
        description: 'Subsidy on quality seeds and equipment'
      }
    ];

    // Mock subsidy calculator
    const subsidies = {
      seeds: {
        eligible: true,
        amount: '₹1,200',
        description: 'Subsidy on certified seeds'
      },
      fertilizer: {
        eligible: true,
        amount: '₹2,500',
        description: 'Fertilizer subsidy through DBT'
      },
      equipment: {
        eligible: true,
        amount: '₹15,000',
        description: 'Subsidy on farm equipment (50% of cost)'
      }
    };

    // Mock DBT history
    const dbtHistory = [
      {
        date: '2024-08-15',
        scheme: 'PM-KISAN',
        amount: 2000,
        status: 'Credited',
        utr: 'UTR123456789'
      },
      {
        date: '2024-05-15',
        scheme: 'PM-KISAN',
        amount: 2000,
        status: 'Credited',
        utr: 'UTR123456788'
      },
      {
        date: '2024-02-15',
        scheme: 'PM-KISAN',
        amount: 2000,
        status: 'Credited',
        utr: 'UTR123456787'
      }
    ];

    return NextResponse.json({
      pmKisan,
      soilHealthCard,
      enrolledSchemes,
      subsidies,
      dbtHistory,
      allSchemes: schemes
    });
  } catch (error) {
    console.error('Government API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

