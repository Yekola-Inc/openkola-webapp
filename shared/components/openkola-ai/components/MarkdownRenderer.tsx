"use client";

import React from 'react';
import { cn } from '@/lib/utils';

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

// Parser Markdown simple pour les éléments de base
export function MarkdownRenderer({ content, className }: MarkdownRendererProps) {
  const parseMarkdown = (text: string): React.ReactNode[] => {
    const elements: React.ReactNode[] = [];
    let currentIndex = 0;
    let elementKey = 0;

    // Regex patterns
    const patterns = {
      // Headers (## Titre)
      heading: /^(#{1,6})\s+(.+)$/gm,
      // Bold (**texte**)
      bold: /\*\*(.*?)\*\*/g,
      // Italic (*texte*)
      italic: /(?<!\*)\*(?!\*)([^*]+)\*(?!\*)/g,
      // Code inline (`code`)
      inlineCode: /`([^`]+)`/g,
      // Code block (```code```)
      codeBlock: /```([\s\S]*?)```/g,
      // Links ([texte](url))
      link: /\[([^\]]+)\]\(([^)]+)\)/g,
      // Line breaks (double \n)
      lineBreak: /\n\n/g
    };

    // Fonction pour traiter les éléments inline
    const processInlineElements = (text: string): React.ReactNode[] => {
      const inlineElements: React.ReactNode[] = [];
      let inlineIndex = 0;
      let inlineKey = 0;
      
      const addTextElement = (textContent: string) => {
        if (textContent) {
          inlineElements.push(
            <span key={`text-${inlineKey++}`}>
              {textContent}
            </span>
          );
        }
      };

      // Process bold text
      let match;
      while ((match = patterns.bold.exec(text)) !== null) {
        // Add text before match
        addTextElement(text.slice(inlineIndex, match.index));
        
        // Add bold element
        inlineElements.push(
          <strong key={`bold-${inlineKey++}`} className="font-semibold text-black dark:text-white">
            {match[1]}
          </strong>
        );
        
        inlineIndex = match.index + match[0].length;
      }
      patterns.bold.lastIndex = 0; // Reset regex

      // Add remaining text
      addTextElement(text.slice(inlineIndex));

      // If no inline elements found, return the original text
      return inlineElements.length > 0 ? inlineElements : [text];
    };

    // Split by paragraphs first
    const paragraphs = content.split('\n\n').filter(p => p.trim());

    paragraphs.forEach((paragraph, index) => {
      const trimmedParagraph = paragraph.trim();
      
      // Check for headers
      const headerMatch = trimmedParagraph.match(/^(#{1,6})\s+(.+)$/);
      if (headerMatch) {
        const level = headerMatch[1].length;
        const text = headerMatch[2];
        const HeadingTag = `h${Math.min(level, 6)}` as keyof JSX.IntrinsicElements;
        
        elements.push(
          React.createElement(
            HeadingTag,
            {
              key: `heading-${elementKey++}`,
              className: cn(
                "font-bold text-black dark:text-white mt-4 mb-2",
                level === 1 && "text-2xl",
                level === 2 && "text-xl",
                level === 3 && "text-lg",
                level >= 4 && "text-base"
              )
            },
            processInlineElements(text)
          )
        );
        return;
      }

      // Check for code blocks
      const codeBlockMatch = trimmedParagraph.match(/^```([\s\S]*?)```$/);
      if (codeBlockMatch) {
        elements.push(
          <pre key={`code-${elementKey++}`} className="bg-gray-100 dark:bg-gray-900 p-3 rounded-md border border-gray-200 dark:border-gray-800 overflow-x-auto my-3">
            <code className="text-sm font-mono text-gray-800 dark:text-gray-200">
              {codeBlockMatch[1].trim()}
            </code>
          </pre>
        );
        return;
      }

      // Regular paragraph with inline formatting
      if (trimmedParagraph) {
        elements.push(
          <p key={`paragraph-${elementKey++}`} className="mb-3 last:mb-0">
            {processInlineElements(trimmedParagraph)}
          </p>
        );
      }
    });

    return elements.length > 0 ? elements : [content];
  };

  return (
    <div className={cn("markdown-content", className)}>
      {parseMarkdown(content)}
    </div>
  );
}

// Version simplifiée pour les cas basiques
export function SimpleMarkdownRenderer({ content, className }: MarkdownRendererProps) {
  // Version ultra-simple avec juste bold et headers
  const renderSimple = (text: string) => {
    // Headers (## Titre)
    let processed = text.replace(/^(#{1,6})\s+(.+)$/gm, (match, hashes, title) => {
      const level = hashes.length;
      const size = level === 1 ? 'text-xl' : level === 2 ? 'text-lg' : 'text-base';
      return `<h${level} class="font-bold ${size} text-black dark:text-white mt-4 mb-2">${title}</h${level}>`;
    });

    // Bold (**texte**)
    processed = processed.replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold text-black dark:text-white">$1</strong>');

    // Italic (*texte*)
    processed = processed.replace(/(?<!\*)\*(?!\*)([^*]+)\*(?!\*)/g, '<em class="italic">$1</em>');

    // Line breaks
    processed = processed.replace(/\n\n/g, '</p><p class="mb-3">');
    processed = `<p class="mb-3">${processed}</p>`;

    return { __html: processed };
  };

  return (
    <div 
      className={cn("markdown-content", className)}
      dangerouslySetInnerHTML={renderSimple(content)}
    />
  );
}