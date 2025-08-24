"use client";

import { useState, useRef } from "react";
import { Card, CardBody } from "@heroui/card";
import { Button } from "@/shared/components/ui/button";
import { Icons } from "@/shared/components/icons";

// ========================================
// TYPES
// ========================================

interface Certificate {
  id: string;
  certificateNumber: string;
  issuedAt: string;
  completedAt: string;
  finalScore?: number;
  course: {
    title: string;
    instructor: string;
  };
  student: {
    name: string;
  };
}

interface CertificateViewerProps {
  certificate: Certificate;
}

// ========================================
// COMPOSANT PRINCIPAL
// ========================================

export function CertificateViewer({ certificate }: CertificateViewerProps) {
  const [isDownloading, setIsDownloading] = useState(false);
  const certificateRef = useRef<HTMLDivElement>(null);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("fr-FR", {
      year: "numeric",
      month: "long",
      day: "numeric"
    });
  };

  const handleDownload = async () => {
    try {
      setIsDownloading(true);
      
      // Import html2canvas dynamically
      const html2canvas = (await import('html2canvas')).default;
      
      if (certificateRef.current) {
        const canvas = await html2canvas(certificateRef.current, {
          backgroundColor: '#ffffff',
          scale: 2,
          useCORS: true,
          allowTaint: true
        });

        // Convert to blob and download
        canvas.toBlob((blob) => {
          if (blob) {
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `certificate-${certificate.certificateNumber}.png`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
          }
        }, 'image/png', 1.0);
      }
    } catch (error) {
      console.error('Erreur téléchargement certificat:', error);
    } finally {
      setIsDownloading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Actions */}
      <div className="flex gap-3 justify-end print:hidden">
        <Button
          variant="outline"
          onClick={handlePrint}
          startContent={<Icons.printer className="w-4 h-4" />}
        >
          Imprimer
        </Button>
        <Button
          variant="primary"
          onClick={handleDownload}
          isLoading={isDownloading}
          startContent={!isDownloading && <Icons.download className="w-4 h-4" />}
        >
          Télécharger PNG
        </Button>
      </div>

      {/* Certificat */}
      <Card className="max-w-4xl mx-auto border border-gray-200 dark:border-gray-800">
        <CardBody className="p-0">
          <div
            ref={certificateRef}
            className="relative p-12 bg-gradient-to-br from-white via-gray-50 to-white dark:from-gray-900 dark:via-gray-800 dark:to-gray-900"
            style={{ aspectRatio: '1.414/1' }} // Format A4
          >
            {/* Bordure décorative */}
            <div className="absolute inset-4 border-4 border-double border-ai/20 rounded-lg" />
            
            {/* En-tête */}
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-ai rounded-full flex items-center justify-center mx-auto mb-4">
                <Icons.triangle className="h-8 w-8 text-black" />
              </div>
              <h1 className="text-4xl font-ai-title font-bold text-black dark:text-white mb-2">
                OpenKola
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-400 font-ai-body">
                Certificat de réussite
              </p>
            </div>

            {/* Corps du certificat */}
            <div className="text-center space-y-6">
              <div>
                <p className="text-lg text-gray-600 dark:text-gray-400 font-ai-body mb-2">
                  Ceci certifie que
                </p>
                <h2 className="text-3xl font-ai-title font-bold text-black dark:text-white">
                  {certificate.student.name}
                </h2>
              </div>

              <div>
                <p className="text-lg text-gray-600 dark:text-gray-400 font-ai-body mb-2">
                  a terminé avec succès le cours
                </p>
                <h3 className="text-2xl font-ai-title font-semibold text-ai">
                  {certificate.course.title}
                </h3>
              </div>

              {certificate.finalScore && (
                <div>
                  <p className="text-base text-gray-600 dark:text-gray-400 font-ai-body">
                    Score final: <span className="font-semibold text-ai">{Math.round(certificate.finalScore)}%</span>
                  </p>
                </div>
              )}

              <div className="flex justify-center items-center gap-8 mt-8">
                <div className="text-center">
                  <p className="text-sm text-gray-500 dark:text-gray-500 font-ai-body mb-1">
                    Date de completion
                  </p>
                  <p className="text-base font-ai-body font-medium text-black dark:text-white">
                    {formatDate(certificate.completedAt)}
                  </p>
                </div>
                
                <div className="text-center">
                  <p className="text-sm text-gray-500 dark:text-gray-500 font-ai-body mb-1">
                    Instructeur
                  </p>
                  <p className="text-base font-ai-body font-medium text-black dark:text-white">
                    {certificate.course.instructor}
                  </p>
                </div>
              </div>
            </div>

            {/* Pied de page */}
            <div className="absolute bottom-8 left-8 right-8">
              <div className="flex justify-between items-center">
                <div className="text-xs text-gray-400 dark:text-gray-600 font-ai-body">
                  Certificat N°: {certificate.certificateNumber}
                </div>
                <div className="text-xs text-gray-400 dark:text-gray-600 font-ai-body">
                  Émis le: {formatDate(certificate.issuedAt)}
                </div>
              </div>
              
              <div className="text-center mt-4">
                <p className="text-xs text-gray-400 dark:text-gray-600 font-ai-body">
                  Ce certificat atteste de la réussite du parcours d'apprentissage sur OpenKola Platform
                </p>
              </div>
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Styles d'impression */}
      <style jsx>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .certificate-print, .certificate-print * {
            visibility: visible;
          }
          .certificate-print {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
}