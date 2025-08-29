import { NextRequest, NextResponse } from "next/server";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { v4 as uuidv4 } from "uuid";
import { verifyAuth } from "@/lib/auth/auth-utils";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/svg+xml"];
const MAX_SIZE = 10 * 1024 * 1024; // Augmenté à 10MB

// Configuration AWS S3 sécurisée avec variables d'environnement
const s3Client = new S3Client({
  region: process.env.S3_REGION || "us-east-1",
  endpoint: process.env.S3_ENDPOINT,
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID!,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY!,
  },
  forcePathStyle: process.env.S3_USE_PATH_STYLE === "true",
});

export async function POST(request: NextRequest) {
  try {
    // Verify authentication
    const authResult = await verifyAuth(request);

    if (!authResult.success || !authResult.userId) {
      return NextResponse.json(
        { error: authResult.error || "Non autorisé" },
        { status: 401 },
      );
    }

    // Only creators and admins can upload images
    if (!["CREATOR", "ADMIN"].includes(authResult.role || "")) {
      return NextResponse.json(
        { error: "Permissions insuffisantes" },
        { status: 403 },
      );
    }

    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json(
        { error: "Aucun fichier fourni" },
        { status: 400 },
      );
    }

    // Validate file type
    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: "Type de fichier non supporté" },
        { status: 400 },
      );
    }

    // Validate file size
    if (file.size > MAX_SIZE) {
      return NextResponse.json(
        { error: "Fichier trop volumineux (max 5MB)" },
        { status: 400 },
      );
    }

    // Generate unique filename in public folder for public access
    const fileExtension = file.name.split(".").pop();
    const fileName = `public/courses/${uuidv4()}.${fileExtension}`;

    // Convert file to buffer
    const buffer = Buffer.from(await file.arrayBuffer());

    // Upload to S3
    const bucketName = process.env.S3_BUCKET || "openkola-uploads";
    const uploadCommand = new PutObjectCommand({
      Bucket: bucketName,
      Key: fileName,
      Body: buffer,
      ContentType: file.type,
      CacheControl: "max-age=31536000", // 1 year cache
      Metadata: {
        'uploaded-by': authResult.userId,
        'original-name': file.name,
        'upload-date': new Date().toISOString(),
      },
    });

    await s3Client.send(uploadCommand);

    // Generate the public URL
    const region = process.env.S3_REGION || "us-east-1";
    const endpoint = process.env.S3_ENDPOINT;
    
    let imageUrl: string;
    if (endpoint) {
      // MinIO ou custom endpoint
      imageUrl = `${endpoint}/${bucketName}/${fileName}`;
    } else {
      // AWS S3 standard
      imageUrl = `https://${bucketName}.s3.${region}.amazonaws.com/${fileName}`;
    }

    return NextResponse.json({
      success: true,
      url: imageUrl,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Erreur lors de l'upload de l'image" },
      { status: 500 },
    );
  }
}
