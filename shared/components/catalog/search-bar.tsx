"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Input } from "@heroui/input";
import { Card, CardBody } from "@heroui/card";
import { Icons } from "@/shared/components/icons";
import { Chip } from "@heroui/chip";
import { debounce } from "@/shared/utils/debounce";
import { useTranslations } from "@/contexts/i18n-context";

// ========================================
// TYPES
// ========================================

interface SearchSuggestion {
  id: string;
  title: string;
  type: "course" | "language" | "tag" | "instructor";
  metadata?: {
    coursesCount?: number;
    rating?: number;
    level?: string;
  };
}

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onSearch?: () => void;
  placeholder?: string;
  showSuggestions?: boolean;
  recentSearches?: string[];
  onClearRecent?: () => void;
}

// ========================================
// COMPOSANT PRINCIPAL
// ========================================

export function SearchBar({
  value,
  onChange,
  onSearch,
  placeholder,
  showSuggestions = true,
  recentSearches = [],
  onClearRecent
}: SearchBarProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const t = useTranslations();

  // Close les suggestions quand on clique à l'extérieur
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsFocused(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fonction pour charger les suggestions (avec debounce)
  const loadSuggestions = useCallback(
    debounce(async (query: string) => {
      if (query.length < 2) {
        setSuggestions([]);
        return;
      }

      try {
        setIsLoadingSuggestions(true);
        
        // Simuler des suggestions (to be replaced by un vrai appel API)
        const mockSuggestions: SearchSuggestion[] = [
          {
            id: '1',
            title: `${query} - Cours de base`,
            type: 'course',
            metadata: { rating: 4.5, level: 'BEGINNER' }
          },
          {
            id: '2',
            title: `${query} avancé`,
            type: 'course',
            metadata: { rating: 4.8, level: 'ADVANCED' }
          },
          {
            id: '3',
            title: query,
            type: 'language',
            metadata: { coursesCount: 12 }
          }
        ];

        // Ajouter des suggestions basées sur les tags populaires
        if (query.toLowerCase().includes('afr')) {
          mockSuggestions.push({
            id: '4',
            title: 'Langues africaines',
            type: 'tag',
            metadata: { coursesCount: 25 }
          });
        }

        setSuggestions(mockSuggestions);
      } catch (error) {
        console.error('Erreur chargement suggestions:', error);
      } finally {
        setIsLoadingSuggestions(false);
      }
    }, 300),
    []
  );

  useEffect(() => {
    if (showSuggestions && value) {
      loadSuggestions(value);
    } else {
      setSuggestions([]);
    }
  }, [value, showSuggestions, loadSuggestions]);

  const handleSuggestionClick = (suggestion: SearchSuggestion) => {
    onChange(suggestion.title);
    setIsFocused(false);
    if (onSearch) {
      onSearch();
    }
  };

  const handleRecentClick = (search: string) => {
    onChange(search);
    setIsFocused(false);
    if (onSearch) {
      onSearch();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && onSearch) {
      onSearch();
      setIsFocused(false);
    }
  };

  const getSuggestionIcon = (type: SearchSuggestion['type']) => {
    switch (type) {
      case 'course':
        return <Icons.bookOpen className="w-4 h-4" />;
      case 'language':
        return <Icons.languages className="w-4 h-4" />;
      case 'tag':
        return <Icons.flag className="w-4 h-4" />;
      case 'instructor':
        return <Icons.user className="w-4 h-4" />;
      default:
        return <Icons.search className="w-4 h-4" />;
    }
  };

  const getLevelLabel = (level?: string) => {
    switch (level) {
      case 'BEGINNER':
        return t('catalog.beginner');
      case 'INTERMEDIATE':
        return t('catalog.intermediate');
      case 'ADVANCED':
        return t('catalog.advanced');
      default:
        return null;
    }
  };

  const showDropdown = isFocused && (
    suggestions.length > 0 || 
    (recentSearches.length > 0 && !value) ||
    isLoadingSuggestions
  );

  return (
    <div ref={searchRef} className="relative">
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setIsFocused(true)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        startContent={
          <Icons.search className="w-5 h-5 text-gray-400" />
        }
        endContent={
          value && (
            <button
              onClick={() => onChange('')}
              className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded"
            >
              <Icons.close className="w-4 h-4 text-gray-400" />
            </button>
          )
        }
        classNames={{
          input: "font-ai-body",
          inputWrapper: "border-gray-300 dark:border-gray-600"
        }}
        size="lg"
      />

      {/* Dropdown des suggestions */}
      {showDropdown && (
        <Card className="absolute top-full left-0 right-0 mt-2 z-50 border border-gray-200 dark:border-gray-800 shadow-lg">
          <CardBody className="p-0">
            {/* Recherches récentes */}
            {!value && recentSearches.length > 0 && (
              <div className="p-3 border-b border-gray-200 dark:border-gray-800">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-ai-body font-medium text-gray-500 uppercase">
                    {t('catalog.recentSearches')}
                  </span>
                  {onClearRecent && (
                    <button
                      onClick={onClearRecent}
                      className="text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                    >
{t('catalog.clear')}
                    </button>
                  )}
                </div>
                <div className="space-y-1">
                  {recentSearches.slice(0, 5).map((search, index) => (
                    <button
                      key={index}
                      onClick={() => handleRecentClick(search)}
                      className="w-full text-left px-2 py-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded flex items-center gap-2"
                    >
                      <Icons.clock className="w-4 h-4 text-gray-400" />
                      <span className="font-ai-body text-sm text-black dark:text-white">
                        {search}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Loading */}
            {isLoadingSuggestions && (
              <div className="p-4 text-center">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-ai mx-auto"></div>
              </div>
            )}

            {/* Suggestions */}
            {!isLoadingSuggestions && suggestions.length > 0 && (
              <div className="p-3">
                <span className="text-xs font-ai-body font-medium text-gray-500 uppercase">
                  {t('catalog.suggestions')}
                </span>
                <div className="space-y-1 mt-2">
                  {suggestions.map((suggestion) => (
                    <button
                      key={suggestion.id}
                      onClick={() => handleSuggestionClick(suggestion)}
                      className="w-full text-left px-2 py-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded"
                    >
                      <div className="flex items-start gap-3">
                        <div className="mt-0.5 text-gray-400">
                          {getSuggestionIcon(suggestion.type)}
                        </div>
                        <div className="flex-1">
                          <p className="font-ai-body text-sm text-black dark:text-white">
                            {suggestion.title}
                          </p>
                          {suggestion.metadata && (
                            <div className="flex items-center gap-2 mt-1">
                              {suggestion.metadata.rating && (
                                <div className="flex items-center gap-1">
                                  <Icons.star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                                  <span className="text-xs text-gray-500">
                                    {suggestion.metadata.rating}
                                  </span>
                                </div>
                              )}
                              {suggestion.metadata.level && (
                                <Chip size="sm" variant="flat" className="h-5">
                                  {getLevelLabel(suggestion.metadata.level)}
                                </Chip>
                              )}
                              {suggestion.metadata.coursesCount && (
                                <span className="text-xs text-gray-500">
{suggestion.metadata.coursesCount} {t('catalog.courses')}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Aucun résultat */}
            {!isLoadingSuggestions && value && suggestions.length === 0 && (
              <div className="p-4 text-center">
                <p className="text-sm text-gray-500 font-ai-body">
{t('catalog.noSuggestionsFor')} "{value}"
                </p>
              </div>
            )}
          </CardBody>
        </Card>
      )}
    </div>
  );
}