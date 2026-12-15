import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Certification from '@/models/Certification';
import { checkAdminSession } from '@/lib/auth';
import {
  invalidateCache,
  serializeCertification,
  type RawCertDoc,
} from '@/lib/serverCache';

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const isAuthorized = await checkAdminSession();
    if (!isAuthorized) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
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

    await connectToDatabase();
    const rawImgInput = body.imageUrl ? String(body.imageUrl).trim() : '';
    const updateFields: Record<string, unknown> = {
      title: String(body.title).trim(),
      issuer: String(body.issuer).trim(),
      issueDate: body.issueDate ? String(body.issueDate).trim() : '',
      expiryDate: body.expiryDate ? String(body.expiryDate).trim() : '',
      credentialId: body.credentialId ? String(body.credentialId).trim() : '',
      credentialUrl: body.credentialUrl ? String(body.credentialUrl).trim() : '',
      description: body.description ? String(body.description).trim() : '',
      skills,
      displayOrder: Number.isFinite(Number(body.displayOrder))
        ? Number(body.displayOrder)
        : 0,
    };

    // Preserve stored base64 image in MongoDB if admin did not replace/clear the proxy URL
    if (!rawImgInput.startsWith(`/api/certifications/${id}/image`)) {
      updateFields.imageUrl = rawImgInput;
    }

    const updatedCertification = await Certification.findByIdAndUpdate(
      id,
      updateFields,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedCertification) {
      return NextResponse.json(
        { error: 'Certification not found' },
        { status: 404 }
      );
    }

    invalidateCache('api:certifications');
    invalidateCache('ssr:home');
    invalidateCache(`cert:image:${id}`);

    return NextResponse.json(
      serializeCertification(updatedCertification.toObject() as RawCertDoc)
    );
  } catch (error) {
    console.error('Failed to update certification:', error);
    return NextResponse.json(
      { error: 'Failed to update certification' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const isAuthorized = await checkAdminSession();
    if (!isAuthorized) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    await connectToDatabase();
    const deletedCertification = await Certification.findByIdAndDelete(id);

    if (!deletedCertification) {
      return NextResponse.json(
        { error: 'Certification not found' },
        { status: 404 }
      );
    }

    invalidateCache('api:certifications');
    invalidateCache('ssr:home');
    invalidateCache(`cert:image:${id}`);

    return NextResponse.json({
      success: true,
      message: 'Certification deleted successfully',
    });
  } catch (error) {
    console.error('Failed to delete certification:', error);
    return NextResponse.json(
      { error: 'Failed to delete certification' },
      { status: 500 }
    );
  }
}
