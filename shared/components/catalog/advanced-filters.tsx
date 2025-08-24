"use client";

import { useState } from "react";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Button } from "@/shared/components/ui/button";
import { Icons } from "@/shared/components/icons";
import { Slider } from "@heroui/slider";
import { Checkbox } from "@heroui/checkbox";
import { RadioGroup, Radio } from "@heroui/radio";
import { Chip } from "@heroui/chip";
import { Accordion, AccordionItem } from "@heroui/accordion";

// ========================================
// TYPES
// ========================================

export interface FilterOptions {
  query?: string;
  type?: "LANGUAGE" | "CULTURE" | "OTHER";
  level?: "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
  language?: string;
  region?: string;
  tags?: string[];
  isFree?: boolean;
  minRating?: number;
  maxDuration?: number;
  instructor?: string;
  hasQuiz?: boolean;
  hasCertificate?: boolean;
  sortBy?: string;
}

interface AdvancedFiltersProps {
  filters: FilterOptions;
  onFiltersChange: (filters: FilterOptions) => void;
  onReset?: () => void;
  availableLanguages?: string[];
  availableRegions?: string[];
  availableTags?: string[];
  availableInstructors?: { id: string; name: string }[];
}

// ========================================
// COMPOSANT PRINCIPAL
// ========================================

export function AdvancedFilters({
  filters,
  onFiltersChange,
  onReset,
  availableLanguages = [],
  availableRegions = [],
  availableTags = [],
  availableInstructors = []
}: AdvancedFiltersProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleFilterChange = (key: keyof FilterOptions, value: any) => {
    onFiltersChange({
      ...filters,
      [key]: value
    });
  };

  const handleTagToggle = (tag: string) => {
    const currentTags = filters.tags || [];
    const newTags = currentTags.includes(tag)
      ? currentTags.filter(t => t !== tag)
      : [...currentTags, tag];
    handleFilterChange('tags', newTags);
  };

  const activeFiltersCount = Object.keys(filters).filter(
    key => filters[key as keyof FilterOptions] !== undefined && 
           key !== 'query' && 
           key !== 'sortBy'
  ).length;

  return (
    <Card className="border border-gray-200 dark:border-gray-800">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Icons.filter className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            <h3 className="text-lg font-ai-title font-semibold text-black dark:text-white">
              Filtres
            </h3>
            {activeFiltersCount > 0 && (
              <Chip size="sm" color="primary" variant="flat">
                {activeFiltersCount}
              </Chip>
            )}
          </div>
          <div className="flex items-center gap-2">
            {activeFiltersCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onReset}
                startContent={<Icons.close className="w-3 h-3" />}
              >
                Réinitialiser
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
              startContent={
                isExpanded ? 
                  <Icons.chevronUp className="w-4 h-4" /> : 
                  <Icons.chevronDown className="w-4 h-4" />
              }
            >
              {isExpanded ? 'Moins' : 'Plus'}
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardBody className="pt-0">
        <div className="space-y-4">
          {/* Filtres de base toujours visibles */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Type de cours */}
            <div>
              <label className="block text-sm font-ai-body font-medium text-black dark:text-white mb-2">
                Type de cours
              </label>
              <RadioGroup
                value={filters.type || ""}
                onValueChange={(value) => handleFilterChange('type', value || undefined)}
              >
                <Radio value="">Tous</Radio>
                <Radio value="LANGUAGE">Langue</Radio>
                <Radio value="CULTURE">Culture</Radio>
                <Radio value="OTHER">Autre</Radio>
              </RadioGroup>
            </div>

            {/* Niveau */}
            <div>
              <label className="block text-sm font-ai-body font-medium text-black dark:text-white mb-2">
                Niveau
              </label>
              <RadioGroup
                value={filters.level || ""}
                onValueChange={(value) => handleFilterChange('level', value || undefined)}
              >
                <Radio value="">Tous</Radio>
                <Radio value="BEGINNER">Débutant</Radio>
                <Radio value="INTERMEDIATE">Intermédiaire</Radio>
                <Radio value="ADVANCED">Avancé</Radio>
              </RadioGroup>
            </div>

            {/* Options rapides */}
            <div>
              <label className="block text-sm font-ai-body font-medium text-black dark:text-white mb-2">
                Options
              </label>
              <div className="space-y-2">
                <Checkbox
                  isSelected={filters.isFree || false}
                  onValueChange={(value) => handleFilterChange('isFree', value || undefined)}
                >
                  Cours gratuits uniquement
                </Checkbox>
                <Checkbox
                  isSelected={filters.hasQuiz || false}
                  onValueChange={(value) => handleFilterChange('hasQuiz', value || undefined)}
                >
                  Avec quiz
                </Checkbox>
                <Checkbox
                  isSelected={filters.hasCertificate || false}
                  onValueChange={(value) => handleFilterChange('hasCertificate', value || undefined)}
                >
                  Avec certificat
                </Checkbox>
              </div>
            </div>
          </div>

          {/* Filtres avancés (collapsibles) */}
          {isExpanded && (
            <div className="space-y-4 pt-4 border-t border-gray-200 dark:border-gray-800">
              {/* Note minimum */}
              <div>
                <label className="block text-sm font-ai-body font-medium text-black dark:text-white mb-2">
                  Note minimum : {filters.minRating || 0} ⭐
                </label>
                <Slider
                  size="sm"
                  step={0.5}
                  maxValue={5}
                  minValue={0}
                  value={filters.minRating || 0}
                  onChange={(value) => handleFilterChange('minRating', value)}
                  className="max-w-md"
                  color="warning"
                />
              </div>

              {/* Durée maximum */}
              <div>
                <label className="block text-sm font-ai-body font-medium text-black dark:text-white mb-2">
                  Durée maximum : {filters.maxDuration || 100} heures
                </label>
                <Slider
                  size="sm"
                  step={5}
                  maxValue={100}
                  minValue={0}
                  value={filters.maxDuration || 100}
                  onChange={(value) => handleFilterChange('maxDuration', value)}
                  className="max-w-md"
                />
              </div>

              {/* Langue enseignée */}
              {availableLanguages.length > 0 && (
                <div>
                  <label className="block text-sm font-ai-body font-medium text-black dark:text-white mb-2">
                    Langue enseignée
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {availableLanguages.map(lang => (
                      <Chip
                        key={lang}
                        variant={filters.language === lang ? "solid" : "flat"}
                        color={filters.language === lang ? "primary" : "default"}
                        onClick={() => handleFilterChange('language', filters.language === lang ? undefined : lang)}
                        className="cursor-pointer"
                      >
                        {lang}
                      </Chip>
                    ))}
                  </div>
                </div>
              )}

              {/* Région */}
              {availableRegions.length > 0 && (
                <div>
                  <label className="block text-sm font-ai-body font-medium text-black dark:text-white mb-2">
                    Région culturelle
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {availableRegions.map(region => (
                      <Chip
                        key={region}
                        variant={filters.region === region ? "solid" : "flat"}
                        color={filters.region === region ? "primary" : "default"}
                        onClick={() => handleFilterChange('region', filters.region === region ? undefined : region)}
                        className="cursor-pointer"
                      >
                        {region}
                      </Chip>
                    ))}
                  </div>
                </div>
              )}

              {/* Tags */}
              {availableTags.length > 0 && (
                <div>
                  <label className="block text-sm font-ai-body font-medium text-black dark:text-white mb-2">
                    Tags
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {availableTags.map(tag => (
                      <Chip
                        key={tag}
                        variant={filters.tags?.includes(tag) ? "solid" : "flat"}
                        color={filters.tags?.includes(tag) ? "primary" : "default"}
                        onClick={() => handleTagToggle(tag)}
                        className="cursor-pointer"
                      >
                        {tag}
                      </Chip>
                    ))}
                  </div>
                </div>
              )}

              {/* Instructeur */}
              {availableInstructors.length > 0 && (
                <div>
                  <label className="block text-sm font-ai-body font-medium text-black dark:text-white mb-2">
                    Instructeur
                  </label>
                  <select
                    value={filters.instructor || ""}
                    onChange={(e) => handleFilterChange('instructor', e.target.value || undefined)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-black dark:text-white font-ai-body"
                  >
                    <option value="">Tous les instructeurs</option>
                    {availableInstructors.map(instructor => (
                      <option key={instructor.id} value={instructor.id}>
                        {instructor.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          )}

          {/* Tri */}
          <div className="pt-4 border-t border-gray-200 dark:border-gray-800">
            <label className="block text-sm font-ai-body font-medium text-black dark:text-white mb-2">
              Trier par
            </label>
            <div className="flex flex-wrap gap-2">
              {[
                { value: 'recent', label: 'Plus récent' },
                { value: 'popular', label: 'Plus populaire' },
                { value: 'rating', label: 'Mieux noté' },
                { value: 'duration', label: 'Durée' },
                { value: 'price_asc', label: 'Prix croissant' },
                { value: 'price_desc', label: 'Prix décroissant' }
              ].map(option => (
                <Chip
                  key={option.value}
                  variant={filters.sortBy === option.value ? "solid" : "flat"}
                  color={filters.sortBy === option.value ? "primary" : "default"}
                  onClick={() => handleFilterChange('sortBy', filters.sortBy === option.value ? undefined : option.value)}
                  className="cursor-pointer"
                >
                  {option.label}
                </Chip>
              ))}
            </div>
          </div>
        </div>
      </CardBody>
    </Card>
  );
}