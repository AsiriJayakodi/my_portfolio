import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import BlogArticle from '@/models/BlogArticle';
import { checkAdminSession } from '@/lib/auth';
import { getCached, setCached, invalidateCache } from '@/lib/serverCache';

export const dynamic = 'force-dynamic';

const BLOGS_CACHE_KEY = 'api:blogs-articles';
const BLOGS_CACHE_TTL_MS = 60 * 1000;
const PUBLIC_CACHE_HEADERS = {
  'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
};

const DEFAULT_ITEMS = [
  {
    title: "Building a Modern Next.js Portfolio with Glassmorphism",
    description: "A comprehensive walk-through on building high-performance modern web portfolios using CSS variables, custom styling, and responsive layout grids.",
    url: "https://www.youtube.com",
    type: "blog",
    image: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8"
  },
  {
    title: "Optimizing Mongoose Connections in Next.js Serverless Routes",
    description: "Learn how to manage database connection reuse, handle mongoose model hot-reloading errors during Next.js development, and configure connection pooling.",
    url: "https://medium.com",
    type: "article",
    image: "https://images.unsplash.com/photo-1555066931-4365d14bab8c"
  }
];

export async function GET() {
  try {
    const cached = getCached<unknown[]>(BLOGS_CACHE_KEY);
    if (cached) {
      return NextResponse.json(cached, { headers: PUBLIC_CACHE_HEADERS });
    }

    try {
      await connectToDatabase();
    } catch (dbError) {
      console.warn("MongoDB connection failed in blogs/articles fetch. Error:", dbError instanceof Error ? dbError.message : dbError);
      return NextResponse.json([]);
    }

    const items = await BlogArticle.find({}).sort({ createdAt: -1 }).lean();
    setCached(BLOGS_CACHE_KEY, items, BLOGS_CACHE_TTL_MS);
    return NextResponse.json(items, { headers: PUBLIC_CACHE_HEADERS });
  } catch (error) {
    console.error("Failed to fetch blogs/articles:", error);
    return NextResponse.json({ error: "Failed to fetch items" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const isAuthorized = await checkAdminSession();
    if (!isAuthorized) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();
    const body = await request.json();
    const newItem = await BlogArticle.create(body);
    invalidateCache(BLOGS_CACHE_KEY);

    return NextResponse.json(newItem, { status: 201 });
  } catch (error) {
    console.error("Failed to create blog/article:", error);
    return NextResponse.json({ error: "Failed to create item" }, { status: 500 });
  }
}
