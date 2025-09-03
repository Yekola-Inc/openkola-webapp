"use client";

import { useState } from "react";
import { Dropdown, DropdownTrigger, DropdownMenu, DropdownItem } from "@heroui/dropdown";
import { Avatar } from "@heroui/avatar";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Icons } from "@/shared/components/icons";
import { Button } from "@/shared/components/ui/button";
import { useProfileEdit } from "@/contexts/profile-edit-context";

// ========================================
// TYPES
// ========================================

interface User {
  id: string;
  firstName?: string;
  lastName?: string;
  email: string;
  avatar?: string;
  role?: string;
}

interface AvatarDropdownProps {
  user: User;
  onLogout: () => void;
}

// ========================================
// COMPOSANT AVATAR DROPDOWN
// ========================================

export function AvatarDropdown({ user, onLogout }: AvatarDropdownProps) {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { openDrawer } = useProfileEdit();
  const t = useTranslations();

  const handleLogout = async () => {
    setIsLoading(true);
    try {
      await onLogout();
    } finally {
      setIsLoading(false);
    }
  };

  const getInitials = () => {
    if (user.firstName && user.lastName) {
      return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
    }
    return user.email[0].toUpperCase();
  };

  const getDisplayName = () => {
    if (user.firstName && user.lastName) {
      return `${user.firstName} ${user.lastName}`;
    }
    return user.email;
  };

  return (
    <Dropdown placement="bottom-end">
      <DropdownTrigger>
        <button className="relative group">
          <div className="w-8 h-8 bg-black dark:bg-white rounded-full flex items-center justify-center text-white dark:text-black text-sm font-semibold hover:scale-105 transition-transform">
            {user.avatar ? (
              <img 
                src={user.avatar} 
                alt={getDisplayName()}
                className="w-full h-full rounded-full object-cover"
              />
            ) : (
              getInitials()
            )}
          </div>
        </button>
      </DropdownTrigger>
      
      <DropdownMenu 
        aria-label="Profile Actions" 
        variant="flat"
        className="bg-white dark:bg-black border border-gray-200 dark:border-gray-800 rounded-xl shadow-lg backdrop-blur-xl min-w-64"
      >
        <DropdownItem 
          key="profile" 
          className="h-16 gap-3 opacity-100 cursor-default"
          textValue="Profile"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-black dark:bg-white rounded-full flex items-center justify-center text-white dark:text-black text-sm font-semibold">
              {user.avatar ? (
                <img 
                  src={user.avatar} 
                  alt={getDisplayName()}
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                getInitials()
              )}
            </div>
            <div className="flex flex-col">
              <span className="font-semibold text-black dark:text-white">
                {getDisplayName()}
              </span>
              <span className="text-sm text-gray-500 dark:text-gray-400">
                {user.email}
              </span>
            </div>
          </div>
        </DropdownItem>
        
        <DropdownItem
          key="profile-view"
          className="text-black dark:text-white hover:bg-gray-50 dark:hover:bg-gray-900 py-2"
          startContent={<Icons.user className="w-4 h-4 text-gray-600 dark:text-gray-400" />}
          onPress={() => router.push("/profile")}
        >
          <span className="font-medium">{t("navigation.profile")}</span>
        </DropdownItem>
        
        <DropdownItem
          key="profile-edit"
          className="text-black dark:text-white hover:bg-gray-50 dark:hover:bg-gray-900 py-2"
          startContent={<Icons.edit className="w-4 h-4 text-gray-600 dark:text-gray-400" />}
          onPress={openDrawer}
        >
          <span className="font-medium">{t("profile.editProfile")}</span>
        </DropdownItem>
        
        {(user.role === 'CREATOR' || user.role === 'ADMIN') ? (
          <DropdownItem
            key="content-studio"
            className="text-black dark:text-white hover:bg-gray-50 dark:hover:bg-gray-900 py-2"
            startContent={<Icons.videoFile className="w-4 h-4 text-gray-600 dark:text-gray-400" />}
            onPress={() => router.push("/studio")}
          >
            <span className="font-medium">{t("navigation.contentStudio")}</span>
          </DropdownItem>
        ) : null}
        
        <DropdownItem
          key="settings"
          className="text-black dark:text-white hover:bg-gray-50 dark:hover:bg-gray-900 py-2"
          startContent={<Icons.settings className="w-4 h-4 text-gray-600 dark:text-gray-400" />}
        >
          <span className="font-medium">{t("navigation.settings")}</span>
        </DropdownItem>
        
        <DropdownItem
          key="help"
          className="text-black dark:text-white hover:bg-gray-50 dark:hover:bg-gray-900 py-2"
          startContent={<Icons.help className="w-4 h-4 text-gray-600 dark:text-gray-400" />}
        >
          <span className="font-medium">{t("navigation.help")}</span>
        </DropdownItem>
        
        <DropdownItem
          key="logout"
          className="text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white hover:bg-gray-100 dark:hover:bg-[#27272A] py-2 border-t border-gray-200 dark:border-gray-700 mt-1"
          startContent={
            isLoading ? (
              <div className="animate-spin h-4 w-4 border-2 border-gray-600 border-t-transparent rounded-full" />
            ) : (
              <Icons.logout className="w-4 h-4" />
            )
          }
          onPress={handleLogout}
        >
          <span className="font-medium">{isLoading ? t("navigation.loggingOut") : t("navigation.logout")}</span>
        </DropdownItem>
      </DropdownMenu>
    </Dropdown>
  );
}