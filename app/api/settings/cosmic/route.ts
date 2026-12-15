import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import CosmicSettings from '@/models/CosmicSettings';
import { checkAdminSession } from '@/lib/auth';
import { DEFAULT_COSMIC_SETTINGS } from '@/lib/cosmicConstants';
import { getCached, setCached, invalidateCache } from '@/lib/serverCache';

const COSMIC_CACHE_KEY = 'api:cosmic';
const COSMIC_CACHE_TTL_MS = 60 * 1000;
const PUBLIC_CACHE_HEADERS = {
  'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
};

export async function GET() {
  try {
    const cached = getCached<Record<string, unknown>>(COSMIC_CACHE_KEY);
    if (cached) {
      return NextResponse.json(cached, { headers: PUBLIC_CACHE_HEADERS });
    }

    try {
      await connectToDatabase();
    } catch {
      return NextResponse.json(DEFAULT_COSMIC_SETTINGS);
    }

    let settings = await CosmicSettings.findOne({}).lean<Record<string, unknown>>();
    if (!settings) {
      const created = await CosmicSettings.create(DEFAULT_COSMIC_SETTINGS);
      settings = created.toObject() as Record<string, unknown>;
    }

    setCached(COSMIC_CACHE_KEY, settings, COSMIC_CACHE_TTL_MS);
    return NextResponse.json(settings, { headers: PUBLIC_CACHE_HEADERS });
  } catch (error) {
    console.error('Failed to fetch cosmic settings:', error);
    return NextResponse.json(DEFAULT_COSMIC_SETTINGS);
  }
}

export async function PUT(request: Request) {
  try {
    const isAuthorized = await checkAdminSession();
    if (!isAuthorized) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectToDatabase();
    const body = await request.json();

    let settings = await CosmicSettings.findOne({});
    if (settings) {
      settings = await CosmicSettings.findByIdAndUpdate(settings._id, body, {
        new: true,
        runValidators: true,
      });
    } else {
      settings = await CosmicSettings.create(body);
    }

    invalidateCache(COSMIC_CACHE_KEY);
    return NextResponse.json(settings);
  } catch (error) {
    console.error('Failed to update cosmic settings:', error);
    return NextResponse.json({ error: 'Failed to update cosmic settings' }, { status: 500 });
  }
}
