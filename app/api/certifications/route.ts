import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Certification from '@/models/Certification';
import { checkAdminSession } from '@/lib/auth';
import {
  getCached,
  setCached,
  invalidateCache,
  serializeCertification,
  type RawCertDoc,
} from '@/lib/serverCache';

const DEFAULT_CERTIFICATIONS = [
  {
    title: 'Certificate Course in Web Development',
    issuer: 'CODL, University of Moratuwa',
    issueDate: '2024',
    expiryDate: '',
    credentialId: '',
    credentialUrl: '',
    imageUrl: '',
    description:
      'Comprehensive training in modern full-stack web design, responsive UI engineering, and server-side fundamentals.',
    skills: ['HTML5', 'CSS3', 'JavaScript', 'Web Engineering'],
    displayOrder: 1,
  },
  {
    title: 'Certificate Course in Computer Application Assistant',
    issuer: 'YES Computer Institute',
    issueDate: '2023',
    expiryDate: '',
    credentialId: '',
    credentialUrl: '',
    imageUrl: '',
    description:
      'Hands-on certification covering office automation, productivity workflows, and core computing operations.',
    skills: ['IT Fundamentals', 'Productivity Systems'],
    displayOrder: 2,
  },
  {
    title: 'Web Design for Beginners',
    issuer: 'Sololearn',
    issueDate: '2023',
    expiryDate: '',
    credentialId: '',
    credentialUrl: '',
    imageUrl: '',
    description:
      'Foundational web development certificate focused on semantic markup, CSS layout systems, and interactive interfaces.',
    skills: ['HTML', 'CSS', 'UI Design'],
    displayOrder: 3,
  },
];

let seedPromise: Promise<void> | null = null;

async function ensureSeededCertifications() {
  if (!seedPromise) {
    seedPromise = (async () => {
      const count = await Certification.countDocuments();
      if (count === 0) {
        await Certification.bulkWrite(
          DEFAULT_CERTIFICATIONS.map((cert) => ({
            updateOne: {
              filter: { title: cert.title, issuer: cert.issuer },
              update: { $setOnInsert: cert },
              upsert: true,
            },
          }))
        );
      }
    })().finally(() => {
      seedPromise = null;
    });
  }
  await seedPromise;
}

export async function GET() {
  try {
    const cached = getCached<ReturnType<typeof serializeCertification>[]>('api:certifications');
    if (cached) {
      return NextResponse.json(cached, {
        headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' },
      });
    }

    try {
      await connectToDatabase();
    } catch (dbError) {
      console.warn(
        'MongoDB connection failed in certifications fetch. Returning default fallback certifications. Error:',
        dbError instanceof Error ? dbError.message : dbError
      );
      return NextResponse.json(DEFAULT_CERTIFICATIONS);
    }

    let certifications = await Certification.find({})
      .sort({
        displayOrder: 1,
        createdAt: -1,
      })
      .lean<RawCertDoc[]>();
    if (certifications.length === 0) {
      await ensureSeededCertifications();
      certifications = await Certification.find({})
        .sort({
          displayOrder: 1,
          createdAt: -1,
        })
        .lean<RawCertDoc[]>();
    }

    const serialized = certifications.map((doc) => serializeCertification(doc));
    setCached('api:certifications', serialized, 60 * 1000);

    return NextResponse.json(serialized, {
      headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' },
    });
  } catch (error) {
    console.error('Failed to fetch certifications:', error);
    return NextResponse.json(
      { error: 'Failed to fetch certifications' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const isAuthorized = await checkAdminSession();
    if (!isAuthorized) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectToDatabase();
    const body = await request.json();

    if (!body?.title?.trim() || !body?.issuer?.trim()) {
      return NextResponse.json(
        { error: 'Title and issuer are required.' },
        { status: 400 }
      );
    }

    const skills = Array.isArray(body.skills)
      ? body.skills.map((s: unknown) => String(s).trim()).filter(Boolean)
      : [];

    const newCertification = await Certification.create({
      title: String(body.title).trim(),
      issuer: String(body.issuer).trim(),
      issueDate: body.issueDate ? String(body.issueDate).trim() : '',
      expiryDate: body.expiryDate ? String(body.expiryDate).trim() : '',
      credentialId: body.credentialId ? String(body.credentialId).trim() : '',
      credentialUrl: body.credentialUrl ? String(body.credentialUrl).trim() : '',
      imageUrl: body.imageUrl ? String(body.imageUrl).trim() : '',
      description: body.description ? String(body.description).trim() : '',
      skills,
      displayOrder: Number.isFinite(Number(body.displayOrder))
        ? Number(body.displayOrder)
        : 0,
    });

    invalidateCache('api:certifications');
    invalidateCache('ssr:home');

    return NextResponse.json(
      serializeCertification(newCertification.toObject() as RawCertDoc),
      { status: 201 }
    );
  } catch (error) {
    console.error('Failed to create certification:', error);
    return NextResponse.json(
      { error: 'Failed to create certification' },
      { status: 500 }
    );
  }
}
