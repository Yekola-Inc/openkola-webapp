"use client";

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
import { useAuth } from "@/contexts/auth-context";

export const Navbar = () => {
  const { user, isLoading, logout } = useAuth();

  return (
    <HeroUINavbar maxWidth="xl" position="sticky" className="bg-white/80 dark:bg-black/80 backdrop-blur-sm">
      <NavbarContent className="basis-1/5 sm:basis-full" justify="start">
        <NavbarBrand as="li" className="gap-3 max-w-fit">
          <NextLink className="flex justify-start items-center gap-2 group" href="/">
            <div className="w-8 h-8 bg-black dark:bg-white rounded-lg flex items-center justify-center group-hover:bg-ai transition-colors duration-300">
              <Icons.triangle className="h-5 w-5 text-white dark:text-black group-hover:text-black" />
            </div>
            <p className="font-ai-title text-xl text-black dark:text-white">OpenKola</p>
          </NextLink>
        </NavbarBrand>
      </NavbarContent>

      <NavbarContent justify="end">
        <NavbarItem className="hidden sm:flex gap-4 items-center">
          <LanguageSwitcher />
          <ThemeSwitch />
        </NavbarItem>
        
        {user ? (
          <NavbarItem>
            <AvatarDropdown user={user} onLogout={logout} />
          </NavbarItem>
        ) : (
          <>
            <NavbarItem>
              <Button
                as={NextLink}
                href="/auth/login"
                variant="ghost"
                size="sm"
              >
                Connexion
              </Button>
            </NavbarItem>
            <NavbarItem>
              <Button
                as={NextLink}
                href="/auth/register"
                variant="primary"
                size="sm"
              >
                Inscription
              </Button>
            </NavbarItem>
          </>
        )}
      </NavbarContent>

      <NavbarContent className="sm:hidden basis-1 pl-4" justify="end">
        <ThemeSwitch />
        <NavbarMenuToggle />
      </NavbarContent>

      <NavbarMenu className="bg-white dark:bg-black">
        <div className="mx-4 mt-8 flex flex-col gap-4">
          {user ? (
            <>
              <NavbarMenuItem>
                <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
                  <div className="w-10 h-10 bg-ai rounded-full flex items-center justify-center">
                    <span className="font-ai-title font-bold text-black text-sm">
                      {user.firstName?.[0]}{user.lastName?.[0]}
                    </span>
                  </div>
                  <div className="flex-1">
                    <p className="font-ai-title font-semibold text-black dark:text-white">
                      {user.firstName} {user.lastName}
                    </p>
                    <p className="text-sm font-ai-body text-gray-500 dark:text-gray-400">
                      {user.email}
                    </p>
                  </div>
                </div>
              </NavbarMenuItem>
              <NavbarMenuItem>
                <Button
                  variant="ghost"
                  className="w-full justify-start"
                  icon={<Icons.dashboard className="w-4 h-4" />}
                >
                  Tableau de bord
                </Button>
              </NavbarMenuItem>
              <NavbarMenuItem>
                <Button
                  variant="ghost"
                  className="w-full justify-start"
                  icon={<Icons.settings className="w-4 h-4" />}
                >
                  Paramètres
                </Button>
              </NavbarMenuItem>
              <NavbarMenuItem>
                <Button
                  variant="destructive"
                  className="w-full justify-start"
                  icon={<Icons.logout className="w-4 h-4" />}
                  onPress={logout}
                >
                  Se déconnecter
                </Button>
              </NavbarMenuItem>
            </>
          ) : (
            <>
              <NavbarMenuItem>
                <Button
                  as={NextLink}
                  href="/auth/login"
                  variant="ghost"
                  className="w-full justify-start"
                >
                  Connexion
                </Button>
              </NavbarMenuItem>
              <NavbarMenuItem>
                <Button
                  as={NextLink}
                  href="/auth/register"
                  variant="primary"
                  className="w-full justify-start"
                >
                  Inscription
                </Button>
              </NavbarMenuItem>
            </>
          )}
        </div>
      </NavbarMenu>
    </HeroUINavbar>
  );
};
