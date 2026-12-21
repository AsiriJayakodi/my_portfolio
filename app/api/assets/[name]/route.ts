import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import SiteAsset from '@/models/SiteAsset';
import { getCached, setCached } from '@/lib/serverCache';

// Asset names are not versioned, so the Vercel CDN copy refreshes daily (browsers keep the long cache as before)
const ASSET_CACHE_CONTROL = 'public, max-age=31536000, s-maxage=86400, stale-while-revalidate=604800';

interface CachedAsset {
  contentType: string;
  body: Uint8Array;
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ name: string }> }
) {
  try {
    const { name } = await context.params;
    if (!name) {
      return NextResponse.json({ error: 'Asset name required' }, { status: 400 });
    }

    const cacheKey = `site:asset:${name}`;
    const cached = getCached<CachedAsset>(cacheKey);
    if (cached) {
      return new NextResponse(new Uint8Array(cached.body), {
        status: 200,
        headers: {
          'Content-Type': cached.contentType,
          'Cache-Control': ASSET_CACHE_CONTROL,
        },
      });
    }

    await connectToDatabase();
    const asset = await SiteAsset.findOne({ name }).lean<{
      contentType: string;
      base64: string;
    }>();

    if (!asset?.base64) {
      return NextResponse.json({ error: 'Asset not found' }, { status: 404 });
    }

    const body = new Uint8Array(Buffer.from(asset.base64, 'base64'));
    setCached<CachedAsset>(cacheKey, { contentType: asset.contentType, body }, 30 * 60 * 1000);

    return new NextResponse(body, {
      status: 200,
      headers: {
        'Content-Type': asset.contentType,
        'Cache-Control': ASSET_CACHE_CONTROL,
      },
    });
  } catch (error) {
    console.error('Failed to serve asset:', error);
    return NextResponse.json({ error: 'Failed to serve asset' }, { status: 500 });
  }
}
