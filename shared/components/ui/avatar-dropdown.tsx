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
        <Avatar
          as="button"
          className="transition-transform hover:scale-105"
          src={user.avatar}
          name={getInitials()}
          size="sm"
          classNames={{
            base: "bg-ai text-black font-ai-title font-bold cursor-pointer",
            name: "text-black font-ai-title"
          }}
        />
      </DropdownTrigger>
      
      <DropdownMenu 
        aria-label="Profile Actions" 
        variant="flat"
        className="bg-white dark:bg-black border border-gray-200 dark:border-gray-800 rounded-lg shadow-lg"
      >
        <DropdownItem 
          key="profile" 
          className="h-14 gap-2 opacity-100"
          textValue="Profile"
        >
          <div className="flex flex-col">
            <span className="font-ai-title font-semibold text-black dark:text-white">
              {getDisplayName()}
            </span>
            <span className="text-sm font-ai-body text-gray-500 dark:text-gray-400">
              {user.email}
            </span>
          </div>
        </DropdownItem>
        
        <DropdownItem
          key="profile-view"
          className="font-ai-body text-black dark:text-white hover:bg-ai/10"
          startContent={<Icons.user className="w-4 h-4" />}
          onPress={() => router.push("/profile")}
        >
          {t("navigation.profile")}
        </DropdownItem>
        
        <DropdownItem
          key="profile-edit"
          className="font-ai-body text-black dark:text-white hover:bg-ai/10"
          startContent={<Icons.edit className="w-4 h-4" />}
          onPress={openDrawer}
        >
          {t("profile.editProfile")}
        </DropdownItem>
        
        {(user.role === 'CREATOR' || user.role === 'ADMIN') ? (
          <DropdownItem
            key="content-studio"
            className="font-ai-body text-black dark:text-white hover:bg-ai/10"
            startContent={<Icons.videoFile className="w-4 h-4" />}
            onPress={() => router.push("/studio")}
          >
            {t("navigation.contentStudio")}
          </DropdownItem>
        ) : null}
        
        <DropdownItem
          key="settings"
          className="font-ai-body text-black dark:text-white hover:bg-ai/10"
          startContent={<Icons.settings className="w-4 h-4" />}
        >
          {t("navigation.settings")}
        </DropdownItem>
        
        <DropdownItem
          key="help"
          className="font-ai-body text-black dark:text-white hover:bg-ai/10"
          startContent={<Icons.help className="w-4 h-4" />}
        >
          {t("navigation.help")}
        </DropdownItem>
        
        <DropdownItem
          key="logout"
          className="text-red-600 font-ai-title hover:bg-red-50 dark:hover:bg-red-950/20"
          startContent={
            isLoading ? (
              <div className="animate-spin h-4 w-4 border-2 border-red-600 border-t-transparent rounded-full" />
            ) : (
              <Icons.logout className="w-4 h-4" />
            )
          }
          onPress={handleLogout}
        >
          {isLoading ? t("navigation.loggingOut") : t("navigation.logout")}
        </DropdownItem>
      </DropdownMenu>
    </Dropdown>
  );
}