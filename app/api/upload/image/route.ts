import { NextRequest, NextResponse } from "next/server";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { v4 as uuidv4 } from "uuid";
import { verifyAuth } from "@/lib/auth/auth-utils";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_SIZE = 5 * 1024 * 1024; // 5MB

// Configuration AWS S3 depuis les variables d'environnement
const s3Config = {
  region: process.env.AWS_REGION || "us-east-1",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "",
  },
};

// Vérifier si on a les credentials AWS, sinon utiliser MinIO local
const useMinIO = !process.env.AWS_ACCESS_KEY_ID && process.env.S3_ENDPOINT;

const s3Client = new S3Client(
  useMinIO
    ? {
        region: process.env.S3_REGION || "us-east-1",
        credentials: {
          accessKeyId: process.env.S3_ACCESS_KEY_ID || "",
          secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || "",
        },
        endpoint: process.env.S3_ENDPOINT,
        forcePathStyle: true,
      }
    : s3Config
);

export async function POST(request: NextRequest) {
  try {
    // Verify authentication
    const authResult = await verifyAuth(request);
    console.log("Auth result:", authResult); // Debug log
    
    if (!authResult.success || !authResult.userId) {
      return NextResponse.json(
        { error: authResult.error || "Non autorisé" },
        { status: 401 }
      );
    }

    // Only creators and admins can upload images
    if (!["CREATOR", "ADMIN"].includes(authResult.role || "")) {
      return NextResponse.json(
        { error: "Permissions insuffisantes" },
        { status: 403 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json(
        { error: "Aucun fichier fourni" },
        { status: 400 }
      );
    }

    // Validate file type
    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: "Type de fichier non supporté" },
        { status: 400 }
      );
    }

    // Validate file size
    if (file.size > MAX_SIZE) {
      return NextResponse.json(
        { error: "Fichier trop volumineux (max 5MB)" },
        { status: 400 }
      );
    }

    // Generate unique filename
    const fileExtension = file.name.split('.').pop();
    const fileName = `courses/${uuidv4()}.${fileExtension}`;

    // Convert file to buffer
    const buffer = Buffer.from(await file.arrayBuffer());

    // Déterminer le bucket à utiliser
    const bucketName = useMinIO 
      ? (process.env.S3_BUCKET || "openkola-uploads")
      : (process.env.AWS_S3_BUCKET || "openkola-uploads");

    // Upload to S3/MinIO
    const uploadCommand = new PutObjectCommand({
      Bucket: bucketName,
      Key: fileName,
      Body: buffer,
      ContentType: file.type,
      CacheControl: "max-age=31536000", // 1 year cache
    });

    await s3Client.send(uploadCommand);

    // Generate the public URL
    const imageUrl = useMinIO
      ? `${process.env.S3_ENDPOINT}/${bucketName}/${fileName}`
      : `https://${bucketName}.s3.${process.env.AWS_REGION || "us-east-1"}.amazonaws.com/${fileName}`;

    return NextResponse.json({
      success: true,
      url: imageUrl,
    });

  } catch (error: any) {
    console.error("Image upload error:", error);
    return NextResponse.json(
      { error: "Erreur lors de l'upload de l'image" },
      { status: 500 }
    );
  }
}