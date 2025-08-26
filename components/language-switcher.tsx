"use client";

import { useLocale, useTranslations, useI18n } from "@/contexts/i18n-context";
import { Button } from "@heroui/button";
import {
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
} from "@heroui/dropdown";
import { ChevronDownIcon } from "@heroicons/react/24/outline";

const locales = [
  { code: "en", name: "English", flag: "🇺🇸" },
  { code: "fr", name: "Français", flag: "🇫🇷" },
  { code: "es", name: "Español", flag: "🇪🇸" },
  { code: "pt", name: "Português", flag: "🇵🇹" },
];

export function LanguageSwitcher() {
  const locale = useLocale();
  const { setLocale } = useI18n();
  const t = useTranslations("common");

  const currentLocale = locales.find((l) => l.code === locale);

  const handleLocaleChange = (newLocale: string) => {
    // Changer la langue via le contexte (pas d'URL)
    setLocale(newLocale as "en" | "fr" | "es" | "pt");
  };

  return (
    <Dropdown>
      <DropdownTrigger>
        <Button
          variant="light"
          size="sm"
          startContent={<span>{currentLocale?.flag}</span>}
          endContent={<ChevronDownIcon className="w-4 h-4" />}
          className="min-w-0 px-2"
        >
          <span className="hidden sm:inline">{currentLocale?.name}</span>
        </Button>
      </DropdownTrigger>
      <DropdownMenu
        aria-label="Select language"
        onAction={(key) => handleLocaleChange(key as string)}
        selectedKeys={[locale]}
        selectionMode="single"
      >
        {locales.map((loc) => (
          <DropdownItem key={loc.code} startContent={<span>{loc.flag}</span>}>
            {loc.name}
          </DropdownItem>
        ))}
      </DropdownMenu>
    </Dropdown>
  );
}
