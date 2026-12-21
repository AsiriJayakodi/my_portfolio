import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Profile from '@/models/Profile';
import {
  getCached,
  setCached,
  decodeImageDataUrl,
  IMMUTABLE_IMAGE_HEADERS,
} from '@/lib/serverCache';

interface CachedImage {
  contentType: string;
  body: Uint8Array;
}

const CACHE_KEY = 'site:asset:profile-avatar';

/** Serves the profile's inline base64 avatar as a binary, CDN-cacheable image */
export async function GET(request: Request) {
  try {
    const cached = getCached<CachedImage>(CACHE_KEY);
    if (cached) {
      return new NextResponse(new Uint8Array(cached.body), {
        status: 200,
        headers: { 'Content-Type': cached.contentType, ...IMMUTABLE_IMAGE_HEADERS },
      });
    }

    await connectToDatabase();
    const doc = await Profile.findOne({}, { avatarUrl: 1 }).lean<{ avatarUrl?: string }>();
    const raw = (doc?.avatarUrl || '').trim();

    if (!raw) {
      return NextResponse.json({ error: 'Avatar not found' }, { status: 404 });
    }

    if (!raw.startsWith('data:')) {
      return NextResponse.redirect(new URL(raw, request.url), 302);
    }

    const decoded = decodeImageDataUrl(raw);
    if (!decoded) {
      return NextResponse.json({ error: 'Invalid image format' }, { status: 404 });
    }

    setCached<CachedImage>(CACHE_KEY, decoded, 30 * 60 * 1000);

    return new NextResponse(new Uint8Array(decoded.body), {
      status: 200,
      headers: { 'Content-Type': decoded.contentType, ...IMMUTABLE_IMAGE_HEADERS },
    });
  } catch (error) {
    console.error('Failed to serve profile avatar:', error);
    return NextResponse.json({ error: 'Failed to serve profile avatar' }, { status: 500 });
  }
}
