import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import crypto from "crypto";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// ========================================
// TYPES ET INTERFACES
// ========================================

export interface UploadConfig {
  maxSize: number;
  allowedTypes: readonly string[];
  compressionEnabled: boolean;
  generateThumbnails: boolean;
  extractMetadata: boolean;
  virusScanEnabled: boolean;
}

export interface MediaFile {
  id: string;
  originalName: string;
  fileName: string;
  mimeType: string;
  size: number;
  url: string;
  thumbnailUrl?: string;
  metadata: Record<string, any>;
  uploadedBy: string;
  uploadDate: Date;
}

export interface ValidationResult {
  isValid: boolean;
  error?: string;
  warnings?: string[];
}

// ========================================
// CONFIGURATIONS PRÉDÉFINIES
// ========================================

export const UPLOAD_CONFIGS = {
  IMAGE: {
    maxSize: 10 * 1024 * 1024, // 10MB
    allowedTypes: [
      "image/jpeg",
      "image/jpg", 
      "image/png",
      "image/webp",
      "image/gif",
      "image/svg+xml"
    ],
    compressionEnabled: true,
    generateThumbnails: true,
    extractMetadata: true,
    virusScanEnabled: true,
  },
  VIDEO: {
    maxSize: 500 * 1024 * 1024, // 500MB
    allowedTypes: [
      "video/mp4",
      "video/webm",
      "video/avi",
      "video/mov",
      "video/quicktime"
    ],
    compressionEnabled: false,
    generateThumbnails: true,
    extractMetadata: true,
    virusScanEnabled: true,
  },
  AUDIO: {
    maxSize: 50 * 1024 * 1024, // 50MB
    allowedTypes: [
      "audio/mpeg",
      "audio/mp3",
      "audio/wav",
      "audio/ogg",
      "audio/aac"
    ],
    compressionEnabled: false,
    generateThumbnails: false,
    extractMetadata: true,
    virusScanEnabled: true,
  },
  DOCUMENT: {
    maxSize: 20 * 1024 * 1024, // 20MB
    allowedTypes: [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/vnd.ms-powerpoint",
      "application/vnd.openxmlformats-officedocument.presentationml.presentation"
    ],
    compressionEnabled: false,
    generateThumbnails: true,
    extractMetadata: true,
    virusScanEnabled: true,
  }
} as const;

// ========================================
// SERVICE D'UPLOAD SÉCURISÉ
// ========================================

export class SecureUploadService {
  private s3Client: S3Client;
  private bucketName: string;

  constructor() {
    this.s3Client = new S3Client({
      region: process.env.S3_REGION || "us-east-1",
      endpoint: process.env.S3_ENDPOINT,
      credentials: {
        accessKeyId: process.env.S3_ACCESS_KEY_ID!,
        secretAccessKey: process.env.S3_SECRET_ACCESS_KEY!,
      },
      forcePathStyle: process.env.S3_USE_PATH_STYLE === "true",
    });
    
    this.bucketName = process.env.S3_BUCKET || "openkola-uploads";
  }

  // ========================================
  // VALIDATION STRICTE DES FICHIERS
  // ========================================

  private async validateFile(file: File, config: UploadConfig): Promise<ValidationResult> {
    const warnings: string[] = [];

    // Vérification taille
    if (file.size > config.maxSize) {
      return {
        isValid: false,
        error: `Fichier trop volumineux. Taille maximale: ${this.formatFileSize(config.maxSize)}`
      };
    }

    // Vérification type MIME
    if (!config.allowedTypes.includes(file.type)) {
      return {
        isValid: false,
        error: `Type de fichier non autorisé. Types acceptés: ${config.allowedTypes.join(", ")}`
      };
    }

    // Vérification extension vs MIME type
    const extension = file.name.split('.').pop()?.toLowerCase();
    const expectedExtensions = this.getExpectedExtensions(file.type);
    
    if (extension && !expectedExtensions.includes(extension)) {
      warnings.push("Extension de fichier ne correspond pas au type MIME");
    }

    // Vérification nom de fichier
    if (this.containsSuspiciousPatterns(file.name)) {
      return {
        isValid: false,
        error: "Nom de fichier contient des caractères non autorisés"
      };
    }

    // Taille minimale
    if (file.size < 100) { // 100 bytes minimum
      return {
        isValid: false,
        error: "Fichier trop petit (possiblement corrompu)"
      };
    }

    return {
      isValid: true,
      warnings: warnings.length > 0 ? warnings : undefined
    };
  }

  private getExpectedExtensions(mimeType: string): string[] {
    const mimeToExtensions: Record<string, string[]> = {
      "image/jpeg": ["jpg", "jpeg"],
      "image/png": ["png"],
      "image/webp": ["webp"],
      "image/gif": ["gif"],
      "image/svg+xml": ["svg"],
      "video/mp4": ["mp4"],
      "video/webm": ["webm"],
      "video/avi": ["avi"],
      "audio/mpeg": ["mp3"],
      "audio/wav": ["wav"],
      "audio/ogg": ["ogg"],
      "application/pdf": ["pdf"],
      // ... plus de mappages
    };

    return mimeToExtensions[mimeType] || [];
  }

  private containsSuspiciousPatterns(fileName: string): boolean {
    const suspiciousPatterns = [
      /\.\./,           // Path traversal
      /[<>:"|?*]/,      // Caractères Windows interdits
      /^\.+$/,          // Noms de fichiers cachés suspects
      /\.(exe|bat|cmd|scr|vbs|js|jar)$/i, // Extensions exécutables
    ];

    return suspiciousPatterns.some(pattern => pattern.test(fileName));
  }

  // ========================================
  // GÉNÉRATION DE NOMS SÉCURISÉS
  // ========================================

  private generateSecureFileName(originalName: string, userId: string): string {
    const extension = originalName.split('.').pop()?.toLowerCase() || '';
    const hash = crypto.createHash('sha256')
      .update(`${originalName}-${userId}-${Date.now()}`)
      .digest('hex')
      .substring(0, 16);
    
    const timestamp = Date.now();
    const randomSuffix = crypto.randomBytes(4).toString('hex');
    
    return `${timestamp}-${hash}-${randomSuffix}.${extension}`;
  }

  private generateFilePath(fileName: string, category: string, userId: string): string {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    
    return `uploads/${category}/${year}/${month}/${userId}/${fileName}`;
  }

  // ========================================
  // EXTRACTION DE MÉTADONNÉES
  // ========================================

  private async extractMetadata(file: File, buffer: Buffer): Promise<Record<string, any>> {
    const metadata: Record<string, any> = {
      originalName: file.name,
      size: file.size,
      mimeType: file.type,
      lastModified: file.lastModified ? new Date(file.lastModified) : null,
    };

    // Pour les images, on pourrait utiliser une lib comme 'exifr'
    if (file.type.startsWith('image/')) {
      // TODO: Extraire EXIF, dimensions, etc.
      metadata.category = 'image';
    }

    // Pour les vidéos
    if (file.type.startsWith('video/')) {
      // TODO: Extraire durée, résolution, codec, etc.
      metadata.category = 'video';
    }

    // Pour les audios
    if (file.type.startsWith('audio/')) {
      // TODO: Extraire durée, bitrate, métadonnées audio
      metadata.category = 'audio';
    }

    // Hash du fichier pour déduplication
    metadata.contentHash = crypto.createHash('sha256').update(new Uint8Array(buffer)).digest('hex');

    return metadata;
  }

  // ========================================
  // UPLOAD PRINCIPAL
  // ========================================

  async uploadFile(
    file: File, 
    userId: string, 
    category: 'image' | 'video' | 'audio' | 'document',
    additionalMetadata?: Record<string, any>
  ): Promise<MediaFile> {
    const config = UPLOAD_CONFIGS[category.toUpperCase() as keyof typeof UPLOAD_CONFIGS];
    
    // 1. Validation
    const validation = await this.validateFile(file, config);
    if (!validation.isValid) {
      throw new Error(validation.error!);
    }

    // 2. Génération nom sécurisé
    const secureFileName = this.generateSecureFileName(file.name, userId);
    const filePath = this.generateFilePath(secureFileName, category, userId);

    // 3. Conversion en buffer
    const buffer = Buffer.from(await file.arrayBuffer());

    // 4. Extraction métadonnées
    const metadata = await this.extractMetadata(file, buffer);

    // 5. Upload vers S3
    const uploadCommand = new PutObjectCommand({
      Bucket: this.bucketName,
      Key: filePath,
      Body: buffer,
      ContentType: file.type,
      CacheControl: "max-age=31536000", // 1 an
      Metadata: {
        'uploaded-by': userId,
        'original-name': file.name,
        'upload-date': new Date().toISOString(),
        'content-hash': metadata.contentHash,
        'category': category,
        ...additionalMetadata,
      },
    });

    await this.s3Client.send(uploadCommand);

    // 6. Génération URL
    const url = this.generatePublicUrl(filePath);

    // 7. Création objet MediaFile
    const mediaFile: MediaFile = {
      id: crypto.randomUUID(),
      originalName: file.name,
      fileName: secureFileName,
      mimeType: file.type,
      size: file.size,
      url,
      metadata: {
        ...metadata,
        ...additionalMetadata,
      },
      uploadedBy: userId,
      uploadDate: new Date(),
    };

    // Sauvegarder en base de données
    await this.saveToDatabase(mediaFile, userId, additionalMetadata);

    return mediaFile;
  }

  // ========================================
  // BASE DE DONNÉES
  // ========================================

  private async saveToDatabase(
    mediaFile: MediaFile, 
    userId: string, 
    additionalMetadata?: Record<string, any>
  ): Promise<void> {
    try {
      await prisma.mediaFile.create({
        data: {
          id: mediaFile.id,
          originalName: mediaFile.originalName,
          fileName: mediaFile.fileName,
          mimeType: mediaFile.mimeType,
          size: mediaFile.size,
          url: mediaFile.url,
          thumbnailUrl: mediaFile.thumbnailUrl,
          category: this.getCategoryEnum(mediaFile.metadata.category),
          contentHash: mediaFile.metadata.contentHash,
          uploadedById: userId,
          courseId: additionalMetadata?.courseId || null,
          lessonId: additionalMetadata?.lessonId || null,
          metadata: {
            ...mediaFile.metadata,
            ...additionalMetadata,
          },
        },
      });
    } catch (error) {
      console.error("Erreur sauvegarde base de données:", error);
      // Ne pas faire échouer l'upload si la DB échoue
    }
  }

  async getMediaFiles(
    userId: string,
    filters: {
      category?: string;
      courseId?: string;
      lessonId?: string;
      page?: number;
      limit?: number;
    } = {}
  ) {
    const page = filters.page || 1;
    const limit = Math.min(filters.limit || 20, 50);
    const skip = (page - 1) * limit;

    const where: any = {
      uploadedById: userId,
      isActive: true,
    };

    if (filters.category) {
      where.category = filters.category.toUpperCase();
    }

    if (filters.courseId) {
      where.courseId = filters.courseId;
    }

    if (filters.lessonId) {
      where.lessonId = filters.lessonId;
    }

    const [files, total] = await Promise.all([
      prisma.mediaFile.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        include: {
          uploadedBy: {
            select: { id: true, firstName: true, lastName: true },
          },
          course: {
            select: { id: true, title: true },
          },
          lesson: {
            select: { id: true, title: true },
          },
        },
      }),
      prisma.mediaFile.count({ where }),
    ]);

    return {
      files: files.map(file => ({
        id: file.id,
        originalName: file.originalName,
        fileName: file.fileName,
        url: file.url,
        thumbnailUrl: file.thumbnailUrl,
        mimeType: file.mimeType,
        size: file.size,
        category: file.category.toLowerCase(),
        uploadDate: file.createdAt,
        uploadedBy: file.uploadedBy,
        course: file.course,
        lesson: file.lesson,
        metadata: file.metadata,
      })),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async getMediaFileById(fileId: string, userId: string) {
    try {
      const file = await prisma.mediaFile.findFirst({
        where: {
          id: fileId,
          uploadedById: userId,
          isActive: true,
        },
        include: {
          uploadedBy: {
            select: { id: true, firstName: true, lastName: true },
          },
          course: {
            select: { id: true, title: true },
          },
          lesson: {
            select: { id: true, title: true },
          },
        },
      });

      if (!file) {
        return null;
      }

      return {
        id: file.id,
        originalName: file.originalName,
        fileName: file.fileName,
        url: file.url,
        thumbnailUrl: file.thumbnailUrl,
        mimeType: file.mimeType,
        size: file.size,
        category: file.category.toLowerCase(),
        uploadDate: file.createdAt,
        uploadedBy: file.uploadedBy,
        course: file.course,
        lesson: file.lesson,
        metadata: file.metadata,
      };
    } catch (error) {
      console.error("Erreur récupération média by ID:", error);
      return null;
    }
  }

  async deleteMediaFile(fileId: string, userId: string): Promise<boolean> {
    try {
      const file = await prisma.mediaFile.findFirst({
        where: {
          id: fileId,
          uploadedById: userId,
          isActive: true,
        },
      });

      if (!file) {
        return false;
      }

      // Soft delete
      await prisma.mediaFile.update({
        where: { id: fileId },
        data: { isActive: false },
      });

      return true;
    } catch (error) {
      console.error("Erreur suppression média:", error);
      return false;
    }
  }

  private getCategoryEnum(category: string): "IMAGE" | "VIDEO" | "AUDIO" | "DOCUMENT" {
    switch (category.toLowerCase()) {
      case "image": return "IMAGE";
      case "video": return "VIDEO";
      case "audio": return "AUDIO";
      case "document": return "DOCUMENT";
      default: return "DOCUMENT";
    }
  }

  // ========================================
  // UTILITAIRES
  // ========================================

  private generatePublicUrl(filePath: string): string {
    const endpoint = process.env.S3_ENDPOINT;
    const region = process.env.S3_REGION || "us-east-1";
    
    if (endpoint) {
      // MinIO ou endpoint personnalisé
      return `${endpoint}/${this.bucketName}/${filePath}`;
    } else {
      // AWS S3 standard
      return `https://${this.bucketName}.s3.${region}.amazonaws.com/${filePath}`;
    }
  }

  private formatFileSize(bytes: number): string {
    const units = ['B', 'KB', 'MB', 'GB'];
    let size = bytes;
    let unitIndex = 0;

    while (size >= 1024 && unitIndex < units.length - 1) {
      size /= 1024;
      unitIndex++;
    }

    return `${size.toFixed(1)} ${units[unitIndex]}`;
  }

  // ========================================
  // MÉTHODES PUBLIQUES POUR DIFFÉRENTS TYPES
  // ========================================

  async uploadImage(file: File, userId: string, additionalMetadata?: Record<string, any>): Promise<MediaFile> {
    return this.uploadFile(file, userId, 'image', additionalMetadata);
  }

  async uploadVideo(file: File, userId: string, additionalMetadata?: Record<string, any>): Promise<MediaFile> {
    return this.uploadFile(file, userId, 'video', additionalMetadata);
  }

  async uploadAudio(file: File, userId: string, additionalMetadata?: Record<string, any>): Promise<MediaFile> {
    return this.uploadFile(file, userId, 'audio', additionalMetadata);
  }

  async uploadDocument(file: File, userId: string, additionalMetadata?: Record<string, any>): Promise<MediaFile> {
    return this.uploadFile(file, userId, 'document', additionalMetadata);
  }
}

// ========================================
// INSTANCE GLOBALE
// ========================================

export const secureUploadService = new SecureUploadService();