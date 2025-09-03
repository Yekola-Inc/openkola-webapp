"use client";

import React, { useState, useRef, useEffect } from "react";
import { usePathname } from "next/navigation";
import {
  Navbar as HeroUINavbar,
  NavbarContent,
  NavbarMenu,
  NavbarMenuToggle,
  NavbarBrand,
  NavbarItem,
  NavbarMenuItem,
} from "@heroui/navbar";
import { Button } from "@/shared/components/ui/button";
import { Kbd } from "@heroui/kbd";
import { Link } from "@heroui/link";
import { Input } from "@heroui/input";
import { link as linkStyles } from "@heroui/theme";
import NextLink from "next/link";
import clsx from "clsx";

import { siteConfig } from "@/config/site";
import { ThemeSwitch } from "@/components/theme-switch";
import { LanguageSwitcher } from "@/components/language-switcher";
import {
  TwitterIcon,
  GithubIcon,
  DiscordIcon,
  HeartFilledIcon,
  SearchIcon,
  Logo,
} from "@/components/icons";
import { Icons } from "@/shared/components/icons";
import { AvatarDropdown } from "@/shared/components/ui/avatar-dropdown";
import { NotificationBell } from "@/shared/components/notifications/notification-bell";
import { useAuth } from "@/contexts/auth-context";
import { useTranslations } from "@/contexts/i18n-context";

export const Navbar = () => {
  const { user, isLoading, logout } = useAuth();
  const pathname = usePathname();
  const t = useTranslations();

  // Helper function to determine if a nav item is active
  const isActive = (path: string) => {
    if (path === '/') return pathname === '/';
    return pathname.startsWith(path);
  };

  return (
    <HeroUINavbar 
      maxWidth="full" 
      position="sticky" 
      className="bg-white/80 dark:bg-black/80 backdrop-blur-xl border-b border-gray-200/50 dark:border-gray-800/50 h-16 supports-[backdrop-filter]:bg-white/60 supports-[backdrop-filter]:dark:bg-black/60"
      shouldHideOnScroll={false}
    >
      {/* Logo Section */}
      <NavbarContent className="basis-1/5 sm:basis-auto" justify="start">
        <NavbarBrand as="li" className="gap-3 max-w-fit">
          <NextLink className="flex justify-start items-center gap-3 hover:opacity-80 transition-all duration-200 group" href="/">
            <div className="relative">
              <div className="w-7 h-7 bg-black dark:bg-white rounded-lg flex items-center justify-center group-hover:scale-105 transition-transform duration-200">
                <Icons.triangle className="h-4 w-4 text-white dark:text-black" />
              </div>
              <div className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-gray-600 dark:bg-gray-400 rounded-full border border-white dark:border-black" />
            </div>
            <div className="hidden sm:block">
              <span className="font-bold text-lg text-black dark:text-white tracking-tight">
                OpenKola
              </span>
              <div className="text-xs text-gray-500 dark:text-gray-400 -mt-1">
                {t('common.languageLearning')}
              </div>
            </div>
          </NextLink>
        </NavbarBrand>
        
        {/* Subtle divider */}
        <div className="hidden lg:block w-px h-5 bg-gray-200 dark:bg-gray-700 mx-4" />
      </NavbarContent>

      {/* Navigation Links */}
      {user && (
        <NavbarContent className="hidden lg:flex gap-1" justify="start">
          <NavbarItem>
            <NextLink 
              href="/openkola-ai"
              className={`relative px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200 group ${
                isActive('/openkola-ai') 
                  ? 'bg-gray-100 dark:bg-[#27272A] text-black dark:text-white shadow-sm' 
                  : 'text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white hover:bg-gray-50 dark:hover:bg-[#27272A]'
              }`}
            >
              <div className="flex items-center gap-2">
                <Icons.sparkles className="w-4 h-4" />
                OpenKola AI
              </div>
              {isActive('/openkola-ai') && (
                <div className="absolute inset-x-0 bottom-0 h-0.5 bg-black dark:bg-white rounded-full" />
              )}
            </NextLink>
          </NavbarItem>
          <NavbarItem>
            <NextLink 
              href="/dashboard"
              className={`relative px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200 group ${
                isActive('/dashboard') 
                  ? 'bg-gray-100 dark:bg-gray-900 text-black dark:text-white shadow-sm' 
                  : 'text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-900'
              }`}
            >
              {t('navigation.dashboard')}
              {isActive('/dashboard') && (
                <div className="absolute inset-x-0 bottom-0 h-0.5 bg-black dark:bg-white rounded-full" />
              )}
            </NextLink>
          </NavbarItem>
          <NavbarItem>
            <NextLink 
              href="/catalog"
              className={`relative px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200 group ${
                isActive('/catalog') 
                  ? 'bg-gray-100 dark:bg-gray-900 text-black dark:text-white shadow-sm' 
                  : 'text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-900'
              }`}
            >
              {t('navigation.catalog')}
              {isActive('/catalog') && (
                <div className="absolute inset-x-0 bottom-0 h-0.5 bg-black dark:bg-white rounded-full" />
              )}
            </NextLink>
          </NavbarItem>
          {(user.role === "CREATOR" || user.role === "ADMIN") && (
            <NavbarItem>
              <NextLink 
                href="/studio"
                className={`relative px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200 group ${
                  isActive('/studio') 
                    ? 'bg-gray-100 dark:bg-gray-900 text-black dark:text-white shadow-sm' 
                    : 'text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-900'
                }`}
              >
                {t('navigation.studio')}
                {isActive('/studio') && (
                  <div className="absolute inset-x-0 bottom-0 h-0.5 bg-black dark:bg-white rounded-full" />
                )}
              </NextLink>
            </NavbarItem>
          )}
          {user.role === "ADMIN" && (
            <NavbarItem>
              <NextLink 
                href="/admin"
                className={`relative px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200 group ${
                  isActive('/admin') 
                    ? 'bg-gray-100 dark:bg-gray-900 text-black dark:text-white shadow-sm' 
                    : 'text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-900'
                }`}
              >
                {t('navigation.admin')}
                {isActive('/admin') && (
                  <div className="absolute inset-x-0 bottom-0 h-0.5 bg-black dark:bg-white rounded-full" />
                )}
              </NextLink>
            </NavbarItem>
          )}
        </NavbarContent>
      )}


      {/* Right Section */}
      <NavbarContent justify="end" className="basis-1/4 sm:basis-auto">
        <div className="flex items-center gap-3">
          {/* Notifications */}
          {user && (
            <div className="relative group">
              <div className="flex items-center hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg p-1 transition-colors duration-200 cursor-pointer">
                <NotificationBell />
                {/* Simple chevron visible */}
                <Icons.chevronDown className="w-3 h-3 text-gray-500 dark:text-gray-400 ml-0.5 group-hover:text-gray-700 dark:group-hover:text-gray-200 transition-colors duration-200" />
              </div>
            </div>
          )}
          
          {/* Language & Theme Switch */}
          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <div className="relative group">
              <div className="flex items-center hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg p-1 transition-colors duration-200">
                <ThemeSwitch />
                <Icons.chevronDown className="w-3 h-3 text-gray-500 dark:text-gray-400 ml-0.5 group-hover:text-gray-700 dark:group-hover:text-gray-200 transition-colors duration-200" />
              </div>
            </div>
          </div>
          
          {/* Authentication */}
          {user ? (
            <div className="flex items-center gap-3 ml-2">
              <div className="hidden sm:flex flex-col items-end">
                <span className="text-sm font-medium text-black dark:text-white">
                  {user.firstName} {user.lastName}
                </span>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {user.role.toLowerCase()}
                </span>
              </div>
              
              <div className="relative group">
                <div className="flex items-center hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg p-1 transition-colors duration-200">
                  <AvatarDropdown user={user} onLogout={logout} />
                  {/* Simple chevron pour avatar */}
                  <Icons.chevronDown className="w-3 h-3 text-gray-500 dark:text-gray-400 ml-0.5 group-hover:text-gray-700 dark:group-hover:text-gray-200 transition-colors duration-200" />
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 ml-2">
              <NextLink
                href="/auth/login"
                className="px-4 py-2 text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-all duration-200"
              >
                {t('navigation.signIn')}
              </NextLink>
              <NextLink
                href="/auth/register"
                className="px-4 py-2 bg-black dark:bg-white text-white dark:text-black hover:bg-gray-800 dark:hover:bg-gray-200 text-sm font-medium rounded-lg transition-all duration-200 shadow-sm hover:shadow-md"
              >
                {t('navigation.signUp')}
              </NextLink>
            </div>
          )}
        </div>
      </NavbarContent>

      {/* Mobile Menu Toggle */}
      <NavbarContent className="lg:hidden basis-1 pl-4" justify="end">
        <div className="flex items-center gap-2">
          {user && (
            <div className="relative group">
              <div className="flex items-center hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg p-1 transition-colors duration-200">
                <NotificationBell />
                <Icons.chevronDown className="w-3 h-3 text-gray-500 dark:text-gray-400 ml-0.5 group-hover:text-gray-700 dark:group-hover:text-gray-200 transition-colors duration-200" />
              </div>
            </div>
          )}
          <LanguageSwitcher />
          <ThemeSwitch />
          <NavbarMenuToggle className="text-black dark:text-white" />
        </div>
      </NavbarContent>

      {/* Mobile Menu */}
      <NavbarMenu className="bg-white dark:bg-black border-t border-gray-200 dark:border-gray-800">
        <div className="mx-4 mt-6 flex flex-col gap-6">

          {user ? (
            <>
              {/* User Profile */}
              <NavbarMenuItem>
                <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
                  <div className="w-10 h-10 bg-black dark:bg-white rounded-full flex items-center justify-center">
                    <span className="font-semibold text-white dark:text-black text-sm">
                      {user.firstName?.[0]}{user.lastName?.[0]}
                    </span>
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-black dark:text-white">
                      {user.firstName} {user.lastName}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {user.email}
                    </p>
                  </div>
                </div>
              </NavbarMenuItem>

              {/* Navigation */}
              <div className="space-y-1">
                <NavbarMenuItem>
                  <NextLink
                    href="/openkola-ai"
                    className={`block w-full px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                      isActive('/openkola-ai') 
                        ? 'bg-gray-100 dark:bg-[#27272A] text-black dark:text-white' 
                        : 'text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white hover:bg-gray-50 dark:hover:bg-[#27272A]'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Icons.sparkles className="w-4 h-4" />
                      OpenKola AI
                    </div>
                  </NextLink>
                </NavbarMenuItem>
                <NavbarMenuItem>
                  <NextLink
                    href="/dashboard"
                    className={`block w-full px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                      isActive('/dashboard') 
                        ? 'bg-gray-100 dark:bg-gray-900 text-black dark:text-white' 
                        : 'text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-900'
                    }`}
                  >
                    {t('navigation.dashboard')}
                  </NextLink>
                </NavbarMenuItem>
                <NavbarMenuItem>
                  <NextLink
                    href="/catalog"
                    className={`block w-full px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                      isActive('/catalog') 
                        ? 'bg-gray-100 dark:bg-gray-900 text-black dark:text-white' 
                        : 'text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-900'
                    }`}
                  >
                    {t('navigation.catalog')}
                  </NextLink>
                </NavbarMenuItem>
                {(user.role === "CREATOR" || user.role === "ADMIN") && (
                  <NavbarMenuItem>
                    <NextLink
                      href="/studio"
                      className={`block w-full px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                        isActive('/studio') 
                          ? 'bg-gray-100 dark:bg-gray-900 text-black dark:text-white' 
                          : 'text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-900'
                      }`}
                    >
                      {t('navigation.studio')}
                    </NextLink>
                  </NavbarMenuItem>
                )}
                <NavbarMenuItem>
                  <NextLink
                    href="/profile"
                    className={`block w-full px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                      isActive('/profile') 
                        ? 'bg-gray-100 dark:bg-gray-900 text-black dark:text-white' 
                        : 'text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-900'
                    }`}
                  >
                    Profile
                  </NextLink>
                </NavbarMenuItem>
              </div>

              {/* Divider */}
              <div className="border-t border-gray-200 dark:border-gray-700" />

              {/* Settings */}
              <div className="space-y-1">
                <NavbarMenuItem>
                  <button className="block w-full px-3 py-2 text-left text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-900 rounded-md transition-colors">
                    Settings
                  </button>
                </NavbarMenuItem>
                <NavbarMenuItem>
                  <button 
                    onClick={logout}
                    className="block w-full px-3 py-2 text-left text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white hover:bg-gray-100 dark:hover:bg-[#27272A] rounded-md transition-colors"
                  >
                    Sign Out
                  </button>
                </NavbarMenuItem>
              </div>
            </>
          ) : (
            <div className="space-y-2">
              <NavbarMenuItem>
                <NextLink
                  href="/auth/login"
                  className="block w-full px-3 py-2 text-center text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-900 rounded-md transition-colors"
                >
                  {t('navigation.signIn')}
                </NextLink>
              </NavbarMenuItem>
              <NavbarMenuItem>
                <NextLink
                  href="/auth/register"
                  className="block w-full px-3 py-2 text-center text-sm font-medium bg-black dark:bg-white text-white dark:text-black hover:bg-gray-800 dark:hover:bg-gray-200 rounded-md transition-colors"
                >
                  {t('navigation.signUp')}
                </NextLink>
              </NavbarMenuItem>
            </div>
          )}
        </div>
      </NavbarMenu>
    </HeroUINavbar>
  );
};