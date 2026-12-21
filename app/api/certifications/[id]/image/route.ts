import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Certification from '@/models/Certification';
import { getCached, setCached } from '@/lib/serverCache';

interface CachedImage {
  contentType: string;
  body: Uint8Array;
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    if (!id) {
      return NextResponse.json({ error: 'Certification ID required' }, { status: 400 });
    }

    const cacheKey = `cert:image:${id}`;
    const cached = getCached<CachedImage>(cacheKey);
    if (cached) {
      return new NextResponse(new Uint8Array(cached.body), {
        status: 200,
        headers: {
          'Content-Type': cached.contentType,
          'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable',
        },
      });
    }

    await connectToDatabase();
    const doc = await Certification.findById(id, { imageUrl: 1 }).lean<{
      imageUrl?: string;
    }>();

    const raw = (doc?.imageUrl || '').trim();
    if (!raw) {
      return NextResponse.json({ error: 'Image not found' }, { status: 404 });
    }

    if (raw.startsWith('http://') || raw.startsWith('https://')) {
      return NextResponse.redirect(raw, 302);
    }

    const match = raw.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
    if (!match) {
      return NextResponse.json({ error: 'Invalid image format' }, { status: 404 });
    }

    const contentType = match[1];
    const buffer = Buffer.from(match[2], 'base64');
    const body = new Uint8Array(buffer);

    setCached<CachedImage>(cacheKey, { contentType, body }, 30 * 60 * 1000);

    return new NextResponse(body, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable',
      },
    });
  } catch (error) {
    console.error('Failed to serve certification image:', error);
    return NextResponse.json(
      { error: 'Failed to serve certification image' },
      { status: 500 }
    );
  }
}
