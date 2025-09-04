"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { CertificateViewer } from "@/shared/components/certificate/certificate-viewer";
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

// ========================================
// PAGE CERTIFICAT
// ========================================

export default function CertificatePage() {
  const params = useParams();
  const certificateId = params.certificateId as string;
  const [certificate, setCertificate] = useState<Certificate | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (certificateId) {
      loadCertificate();
    }
  }, [certificateId]);

  const loadCertificate = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      // Pour cette demo, nous utilisons l'API du cours
      // Dans une vraie app, il faudrait une API dédiée aux certificats par ID
      const response = await fetch(`/api/v1/certificates/${certificateId}`, {
        credentials: "include"
      });

      if (!response.ok) {
        if (response.status === 404) {
          setError("Certificat non trouvé");
        } else if (response.status === 401) {
          setError("Vous n'êtes pas autorisé à voir ce certificat");
        } else {
          setError("Erreur lors du chargement du certificat");
        }
        return;
      }

      const data = await response.json();
      setCertificate(data.certificate);
    } catch (error) {
      console.error("Erreur chargement certificat:", error);
      setError("Erreur lors du chargement du certificat");
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white dark:bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-ai mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400 font-ai-body">
            Chargement du certificat...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-white dark:bg-black flex items-center justify-center">
        <div className="text-center">
          <Icons.error className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-ai-title font-bold text-black dark:text-white mb-2">
            Erreur
          </h1>
          <p className="text-gray-600 dark:text-gray-400 font-ai-body mb-4">
            {error}
          </p>
        </div>
      </div>
    );
  }

  if (!certificate) {
    return (
      <div className="min-h-screen bg-white dark:bg-black flex items-center justify-center">
        <div className="text-center">
          <Icons.fileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h1 className="text-2xl font-ai-title font-bold text-black dark:text-white mb-2">
            Certificat non trouvé
          </h1>
          <p className="text-gray-600 dark:text-gray-400 font-ai-body">
            Le certificat demandé n'existe pas ou n'est plus accessible.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-black py-8">
      <div className="max-w-6xl mx-auto px-4">
        <CertificateViewer certificate={certificate} />
      </div>
    </div>
  );
}