"use client";

import { useEffect } from "react";
import { Icons } from "@/shared/components/icons";
import { Button } from "@/shared/components/ui/button";

interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmText: string;
  cancelText: string;
  isLoading?: boolean;
  type?: "default" | "danger" | "success";
  icon?: React.ReactNode;
}

export function ConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmText,
  cancelText,
  isLoading = false,
  type = "default",
  icon
}: ConfirmationModalProps) {
  
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget && !isLoading) {
      onClose();
    }
  };

  const getIconColor = () => {
    switch (type) {
      case "danger":
        return "text-red-500";
      case "success":
        return "text-ai";
      default:
        return "text-ai";
    }
  };

  const getConfirmButtonVariant = () => {
    switch (type) {
      case "danger":
        return "destructive";
      case "success":
        return "primary";
      default:
        return "primary";
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div 
        className={`fixed inset-0 bg-black/50 backdrop-blur-sm z-50 transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={handleBackdropClick}
      />

      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div 
          className={`bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 max-w-md w-full transform transition-all duration-300 ${
            isOpen ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
          }`}
        >
          <div className="p-6">
            {/* Header avec icône */}
            <div className="flex items-center gap-4 mb-4">
              {icon && (
                <div className={`w-12 h-12 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center ${getIconColor()}`}>
                  {icon}
                </div>
              )}
              <div className="flex-1">
                <h2 className="text-xl font-ai-title font-bold text-black dark:text-white">
                  {title}
                </h2>
              </div>
            </div>

            {/* Description */}
            <p className="text-gray-600 dark:text-gray-300 font-ai-body mb-6 leading-relaxed">
              {description}
            </p>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                onClick={onConfirm}
                loading={isLoading}
                disabled={isLoading}
                variant={getConfirmButtonVariant()}
                className="flex-1"
              >
                {confirmText}
              </Button>
              
              <Button
                onClick={onClose}
                disabled={isLoading}
                variant="outline"
                className="flex-1"
              >
                {cancelText}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}