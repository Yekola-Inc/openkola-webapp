"use client";

import { useState, useEffect } from "react";
import { Button } from "@heroui/button";
import { Input } from "@heroui/input";
import { Select, SelectItem } from "@heroui/select";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { useTranslations } from "next-intl";
// Simple Modal Component
interface SimpleModalProps {
  isOpen: boolean;
  onClose: () => void;
  size?: string;
  scrollBehavior?: string;
  children: React.ReactNode;
}

const Modal: React.FC<SimpleModalProps> = ({ isOpen, onClose, children }) => {
  if (!isOpen) return null;
  
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative bg-white dark:bg-[#0E0E13] rounded-xl shadow-2xl max-w-6xl w-full mx-4 max-h-[90vh] overflow-hidden">
        {children}
      </div>
    </div>
  );
};

const ModalContent: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return <div className="flex flex-col h-full">{children}</div>;
};

const ModalHeader: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="px-6 py-4 border-b border-gray-200 dark:border-[#27272A]">
      {children}
    </div>
  );
};

const ModalBody: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="px-6 py-4 flex-1 overflow-y-auto">
      {children}
    </div>
  );
};

const ModalFooter: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="px-6 py-4 border-t border-gray-200 dark:border-[#27272A] flex justify-end gap-2">
      {children}
    </div>
  );
};
import { 
  Upload, 
  Image as ImageIcon, 
  Video, 
  FileAudio, 
  FileText,
  Trash2,
  Search,
  Filter,
  Plus,
  ExternalLink,
  Download
} from "lucide-react";

interface MediaFile {
  id: string;
  originalName: string;
  fileName: string;
  url: string;
  thumbnailUrl?: string;
  mimeType: string;
  size: number;
  category: string;
  uploadDate: Date;
  uploadedBy: {
    id: string;
    firstName: string;
    lastName: string;
  };
  course?: {
    id: string;
    title: string;
  };
  lesson?: {
    id: string;
    title: string;
  };
}

interface LessonMediaManagerProps {
  lessonId?: string;
  courseId?: string;
  onMediaSelect?: (media: MediaFile) => void;
  selectedMediaIds?: string[];
}

const CATEGORY_ICONS = {
  image: ImageIcon,
  video: Video,
  audio: FileAudio,
  document: FileText,
};

const CATEGORY_COLORS = {
  image: "text-green-600 bg-green-100",
  video: "text-blue-600 bg-blue-100", 
  audio: "text-purple-600 bg-purple-100",
  document: "text-orange-600 bg-orange-100",
};

export function LessonMediaManager({ 
  lessonId, 
  courseId, 
  onMediaSelect,
  selectedMediaIds = []
}: LessonMediaManagerProps) {
  const t = useTranslations();
  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Filtres
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Upload
  const [uploadProgress, setUploadProgress] = useState(0);

  useEffect(() => {
    loadMediaFiles();
  }, [categoryFilter, page, searchQuery]);

  const loadMediaFiles = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: "12",
        ...(categoryFilter !== "all" && { category: categoryFilter }),
        ...(courseId && { courseId }),
        ...(lessonId && { lessonId }),
      });

      const response = await fetch(`/api/v1/upload/media?${params}`);
      if (response.ok) {
        const data = await response.json();
        setMediaFiles(data.files);
        setTotalPages(data.pagination.pages);
      }
    } catch (error) {
      console.error("Erreur lors du chargement des médias:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadProgress(0);

    try {
      const formData = new FormData();
      formData.append("file", file);
      
      // Déterminer la catégorie automatiquement
      const category = getFileCategory(file.type);
      formData.append("category", category);
      
      if (courseId) formData.append("courseId", courseId);
      if (lessonId) formData.append("lessonId", lessonId);

      const response = await fetch("/api/v1/upload/media", {
        method: "POST",
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        setMediaFiles(prev => [data.file, ...prev]);
        
        // Auto-sélectionner le fichier uploadé
        if (onMediaSelect) {
          onMediaSelect(data.file);
        }
      } else {
        const error = await response.json();
        throw new Error(error.error || "Erreur lors de l'upload");
      }
    } catch (error) {
      console.error("Erreur upload:", error);
      alert("Erreur lors de l'upload du fichier");
    } finally {
      setUploading(false);
      setUploadProgress(0);
      // Reset input
      event.target.value = "";
    }
  };

  const getFileCategory = (mimeType: string): string => {
    if (mimeType.startsWith("image/")) return "image";
    if (mimeType.startsWith("video/")) return "video";
    if (mimeType.startsWith("audio/")) return "audio";
    return "document";
  };

  const formatFileSize = (bytes: number): string => {
    const units = ["B", "KB", "MB", "GB"];
    let size = bytes;
    let unitIndex = 0;

    while (size >= 1024 && unitIndex < units.length - 1) {
      size /= 1024;
      unitIndex++;
    }

    return `${size.toFixed(1)} ${units[unitIndex]}`;
  };

  const handleDeleteMedia = async (mediaId: string) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer ce média ?")) return;

    try {
      const response = await fetch(`/api/v1/upload/media/${mediaId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setMediaFiles(prev => prev.filter(m => m.id !== mediaId));
      }
    } catch (error) {
      console.error("Erreur suppression:", error);
      alert("Erreur lors de la suppression");
    }
  };

  const filteredMediaFiles = mediaFiles.filter(media =>
    searchQuery === "" || 
    media.originalName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-4">
      {/* Header avec boutons d'action */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-light text-black dark:text-white tracking-tight">Médias de la lesson</h3>
        <div className="flex items-center gap-2">
          <input
            type="file"
            onChange={handleFileUpload}
            disabled={uploading}
            className="hidden"
            id="media-upload"
            accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.ppt,.pptx"
          />
          <label htmlFor="media-upload">
            <Button
              as="span"
              color="primary"
              startContent={<Upload className="w-4 h-4" />}
              disabled={uploading}
              className="cursor-pointer"
            >
              {uploading ? "Upload..." : "Uploader"}
            </Button>
          </label>
          
          <Button
            variant="ghost"
            startContent={<ExternalLink className="w-4 h-4" />}
            onClick={() => setIsModalOpen(true)}
          >
            Parcourir
          </Button>
        </div>
      </div>

      {/* Progress bar d'upload */}
      {uploading && (
        <div className="w-full bg-gray-200 dark:bg-[#27272A] rounded-full h-2">
          <div 
            className="bg-black dark:bg-white h-2 rounded-full transition-all duration-300"
            style={{ width: `${uploadProgress}%` }}
          />
        </div>
      )}

      {/* Liste des médias attachés à la lesson */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredMediaFiles.map((media) => {
          const IconComponent = CATEGORY_ICONS[media.category as keyof typeof CATEGORY_ICONS] || FileText;
          const colorClass = CATEGORY_COLORS[media.category as keyof typeof CATEGORY_COLORS] || "text-black dark:text-white bg-gray-100 dark:bg-[#27272A]";
          const isSelected = selectedMediaIds.includes(media.id);

          return (
            <Card 
              key={media.id} 
              className={`cursor-pointer transition-all border border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13] ${
                isSelected ? "ring-2 ring-black dark:ring-white bg-gray-50 dark:bg-[#18181B]" : "hover:shadow-lg"
              }`}
              onClick={() => onMediaSelect?.(media)}
            >
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <div className={`p-2 rounded-lg ${colorClass}`}>
                    <IconComponent className="w-5 h-5" />
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    isIconOnly
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteMedia(media.id);
                    }}
                    className="text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardHeader>

              <CardBody className="pt-0">
                {/* Preview pour les images */}
                {media.category === "image" && (
                  <div className="mb-3 rounded-lg overflow-hidden bg-gray-100 dark:bg-[#18181B]">
                    <img 
                      src={media.url} 
                      alt={media.originalName}
                      className="w-full h-32 object-cover"
                      loading="lazy"
                    />
                  </div>
                )}

                <div className="space-y-2">
                  <h4 className="font-light text-sm truncate text-black dark:text-white" title={media.originalName}>
                    {media.originalName}
                  </h4>
                  
                  <div className="flex items-center justify-between text-xs text-gray-500 dark:text-[#71717A]">
                    <span>{formatFileSize(media.size)}</span>
                    <span className="capitalize">{media.category}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      startContent={<Download className="w-3 h-3" />}
                      onClick={(e) => {
                        e.stopPropagation();
                        window.open(media.url, '_blank');
                      }}
                      className="text-xs"
                    >
                      Télécharger
                    </Button>
                  </div>
                </div>
              </CardBody>
            </Card>
          );
        })}
      </div>

      {/* État vide */}
      {filteredMediaFiles.length === 0 && !loading && (
        <div className="text-center py-12 text-gray-500 dark:text-[#71717A]">
          <Upload className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>Aucun média attaché à cette lesson</p>
          <p className="text-sm">Uploadez des fichiers pour commencer</p>
        </div>
      )}

      {/* Modal de navigation étendue */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        size="4xl"
        scrollBehavior="inside"
      >
        <ModalContent>
          <ModalHeader>
            <h3 className="text-lg font-light text-black dark:text-white tracking-tight">Parcourir tous les médias</h3>
          </ModalHeader>
          <ModalBody>
            {/* Filtres in the modal */}
            <div className="flex items-center gap-4 mb-6">
              <Input
                placeholder={t("common.searchPlaceholder")}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                startContent={<Search className="w-4 h-4" />}
                className="flex-1"
              />
              
              <Select
                placeholder={t("common.category")}
                selectedKeys={categoryFilter ? [categoryFilter] : []}
                onSelectionChange={(keys) => setCategoryFilter(Array.from(keys)[0] as string || "all")}
                className="w-48"
              >
                <SelectItem key="all">{t("common.allCategories")}</SelectItem>
                <SelectItem key="image">{t("common.images")}</SelectItem>
                <SelectItem key="video">Vidéos</SelectItem>
                <SelectItem key="audio">Audio</SelectItem>
                <SelectItem key="document">Documents</SelectItem>
              </Select>
            </div>

            {/* Grille des médias in the modal */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 min-h-96">
              {mediaFiles.map((media) => {
                const IconComponent = CATEGORY_ICONS[media.category as keyof typeof CATEGORY_ICONS] || FileText;
                const colorClass = CATEGORY_COLORS[media.category as keyof typeof CATEGORY_COLORS] || "text-black dark:text-white bg-gray-100 dark:bg-[#27272A]";

                return (
                  <Card 
                    key={media.id}
                    className="cursor-pointer hover:shadow-lg transition-all border border-gray-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E13]"
                    onClick={() => {
                      onMediaSelect?.(media);
                      setIsModalOpen(false);
                    }}
                  >
                    <CardBody className="p-3">
                      {media.category === "image" ? (
                        <img 
                          src={media.url} 
                          alt={media.originalName}
                          className="w-full h-20 object-cover rounded mb-2"
                        />
                      ) : (
                        <div className={`w-full h-20 rounded mb-2 flex items-center justify-center ${colorClass}`}>
                          <IconComponent className="w-8 h-8" />
                        </div>
                      )}
                      
                      <p className="text-xs font-light truncate text-black dark:text-white" title={media.originalName}>
                        {media.originalName}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-[#71717A]">
                        {formatFileSize(media.size)}
                      </p>
                    </CardBody>
                  </Card>
                );
              })}
            </div>

            {loading && (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            )}
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" onClick={() => setIsModalOpen(false)}>
              Close
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </div>
  );
}