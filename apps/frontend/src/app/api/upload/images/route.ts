import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { randomUUID } from 'crypto';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  // 1. Authenticate user
  const { error } = await requireAuth(request);
  if (error) return error;

  // 2. Extract files from FormData
  const formData = await request.formData();
  const files = formData.getAll('files') as File[];

  if (!files || files.length === 0) {
    return NextResponse.json({ error: 'No files provided' }, { status: 400 });
  }

  const bucketName = process.env.S3_BUCKET_NAME;
  const accessKeyId = process.env.S3_ACCESS_KEY_ID;
  const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY;

  if (!bucketName || !accessKeyId || !secretAccessKey) {
    console.error("Missing Filebase credentials");
    return NextResponse.json({ error: 'Server storage configuration missing' }, { status: 500 });
  }

  const s3Client = new S3Client({
    endpoint: process.env.S3_ENDPOINT || 'https://s3.filebase.com',
    region: 'us-east-1', // Required for Filebase S3 API
    credentials: { accessKeyId, secretAccessKey }
  });

  const uploadedUrls: string[] = [];

  // 3. Upload each file to Filebase
  for (const file of files) {
    // Generate unique filename
    const extension = file.name.split('.').pop() || 'png';
    const filename = `projects/${Date.now()}-${randomUUID()}.${extension}`;
    
    // Convert File to Buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    try {
      const command = new PutObjectCommand({
        Bucket: bucketName,
        Key: filename,
        Body: buffer,
        ContentType: file.type || 'image/png',
        ACL: 'public-read',
      });
      
      await s3Client.send(command);

      const s3Domain = process.env.S3_ENDPOINT?.includes('filebase') 
        ? 's3.filebase.com' 
        : (process.env.S3_ENDPOINT?.replace(/^https?:\/\//, '') || 's3.filebase.com');
      
      uploadedUrls.push(`https://${bucketName}.${s3Domain}/${filename}`);
    } catch (err: any) {
      console.error('Failed to upload file to Filebase:', err);
      return NextResponse.json({ error: `Filebase upload failed: ${err.message || String(err)}` }, { status: 500 });
    }
  }

  // 4. Return array of public URLs
  return NextResponse.json({ urls: uploadedUrls }, { status: 201 });
}
