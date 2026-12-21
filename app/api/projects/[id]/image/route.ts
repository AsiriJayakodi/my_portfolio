import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Project from '@/models/Project';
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

/**
 * Serves a project's inline base64 screenshot as a binary, CDN-cacheable image
 * so the /api/projects listing stays a few KB instead of several MB.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    if (!id) {
      return NextResponse.json({ error: 'Project ID required' }, { status: 400 });
    }

    const cacheKey = `project:image:${id}`;
    const cached = getCached<CachedImage>(cacheKey);
    if (cached) {
      return new NextResponse(new Uint8Array(cached.body), {
        status: 200,
        headers: { 'Content-Type': cached.contentType, ...IMMUTABLE_IMAGE_HEADERS },
      });
    }

    await connectToDatabase();
    const doc = await Project.findById(id, { image: 1 }).lean<{ image?: string }>();

    const raw = (doc?.image || '').trim();
    if (!raw) {
      return NextResponse.json({ error: 'Image not found' }, { status: 404 });
    }

    if (raw.startsWith('http://') || raw.startsWith('https://')) {
      return NextResponse.redirect(raw, 302);
    }

    const decoded = decodeImageDataUrl(raw);
    if (!decoded) {
      return NextResponse.json({ error: 'Invalid image format' }, { status: 404 });
    }

    setCached<CachedImage>(cacheKey, decoded, 30 * 60 * 1000);

    return new NextResponse(new Uint8Array(decoded.body), {
      status: 200,
      headers: { 'Content-Type': decoded.contentType, ...IMMUTABLE_IMAGE_HEADERS },
    });
  } catch (error) {
    console.error('Failed to serve project image:', error);
    return NextResponse.json({ error: 'Failed to serve project image' }, { status: 500 });
  }
}
