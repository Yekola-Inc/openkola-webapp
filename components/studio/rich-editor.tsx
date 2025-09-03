"use client";

import { useEditor, EditorContent, Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import TextAlign from "@tiptap/extension-text-align";
import { TextStyle } from "@tiptap/extension-text-style";
import { Color } from "@tiptap/extension-color";
import Highlight from "@tiptap/extension-highlight";
import FontFamily from "@tiptap/extension-font-family";
import CodeBlock from "@tiptap/extension-code-block";
import Youtube from "@tiptap/extension-youtube";
import { 
  Bold, 
  Italic, 
  List, 
  ListOrdered, 
  Quote, 
  Undo, 
  Redo,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Image as ImageIcon,
  Link as LinkIcon,
  Code,
  Highlighter,
  Youtube as YoutubeIcon
} from "lucide-react";
import { Button } from "@heroui/button";
import { Input } from "@heroui/input";
import { useState, useRef, useEffect } from "react";

// Simple Popover component
interface SimplePopoverProps {
  children: React.ReactNode;
  trigger: React.ReactNode;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

const SimplePopover: React.FC<SimplePopoverProps> = ({ 
  children, 
  trigger, 
  isOpen, 
  onOpenChange 
}) => {
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        onOpenChange(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, onOpenChange]);

  return (
    <div className="relative" ref={popoverRef}>
      <div onClick={() => onOpenChange(!isOpen)}>
        {trigger}
      </div>
      {isOpen && (
        <div className="absolute top-full left-0 z-50 mt-1 bg-white dark:bg-[#0E0E13] border border-gray-200 dark:border-[#27272A] rounded-lg shadow-lg">
          {children}
        </div>
      )}
    </div>
  );
};

interface RichEditorProps {
  content?: string;
  onChange?: (content: string) => void;
  placeholder?: string;
  className?: string;
  editable?: boolean;
}

interface ToolbarButtonProps {
  editor: Editor;
  action: string;
  icon: React.ReactNode;
  title: string;
  isActive?: (editor: Editor) => boolean;
}

const ToolbarButton: React.FC<ToolbarButtonProps> = ({
  editor,
  action,
  icon,
  title,
  isActive
}) => {
  const handleClick = () => {
    switch (action) {
      case 'bold':
        editor.chain().focus().toggleBold().run();
        break;
      case 'italic':
        editor.chain().focus().toggleItalic().run();
        break;
      case 'bulletList':
        editor.chain().focus().toggleBulletList().run();
        break;
      case 'orderedList':
        editor.chain().focus().toggleOrderedList().run();
        break;
      case 'blockquote':
        editor.chain().focus().toggleBlockquote().run();
        break;
      case 'undo':
        editor.chain().focus().undo().run();
        break;
      case 'redo':
        editor.chain().focus().redo().run();
        break;
      case 'alignLeft':
        editor.chain().focus().setTextAlign('left').run();
        break;
      case 'alignCenter':
        editor.chain().focus().setTextAlign('center').run();
        break;
      case 'alignRight':
        editor.chain().focus().setTextAlign('right').run();
        break;
      case 'codeBlock':
        editor.chain().focus().toggleCodeBlock().run();
        break;
    }
  };

  const active = isActive ? isActive(editor) : false;

  return (
    <Button
      size="sm"
      variant={active ? "solid" : "ghost"}
      color={active ? "primary" : "default"}
      onClick={handleClick}
      title={title}
      className="min-w-unit-8 h-8"
    >
      {icon}
    </Button>
  );
};

const ImageUploadPopover: React.FC<{ editor: Editor }> = ({ editor }) => {
  const [imageUrl, setImageUrl] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const handleAddImage = () => {
    if (imageUrl) {
      editor.chain().focus().setImage({ src: imageUrl }).run();
      setImageUrl("");
      setIsOpen(false);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("category", "image");

      const response = await fetch("/api/v1/upload/media", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Erreur lors de l'upload");
      }

      const data = await response.json();
      editor.chain().focus().setImage({ src: data.file.url }).run();
      setIsOpen(false);
    } catch (error) {
      console.error("Erreur upload image:", error);
      alert("Erreur lors de l'upload de l'image");
    } finally {
      setIsUploading(false);
      // Reset input
      event.target.value = "";
    }
  };

  return (
    <SimplePopover
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      trigger={
        <Button size="sm" variant="ghost" title="Insérer une image">
          <ImageIcon size={16} />
        </Button>
      }
    >
      <div className="p-4 min-w-80">
        <div className="flex flex-col gap-3">
          <h4 className="text-sm font-light">Ajouter une image</h4>
          
          {/* Upload de fichier */}
          <div className="space-y-2">
            <label className="text-xs text-gray-500 dark:text-[#71717A]">
              Uploader depuis votre ordinateur
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              disabled={isUploading}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-light file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 disabled:opacity-50"
            />
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-gray-300" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white dark:bg-[#0E0E13] px-2 text-gray-500 dark:text-[#71717A]">Ou</span>
            </div>
          </div>

          {/* URL manuelle */}
          <div className="space-y-2">
            <label className="text-xs text-gray-500 dark:text-[#71717A]">
              Coller une URL d'image
            </label>
            <Input
              placeholder="https://exemple.com/image.jpg"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              size="sm"
              disabled={isUploading}
            />
          </div>

          <div className="flex gap-2">
            <Button
              size="sm"
              color="primary"
              onClick={handleAddImage}
              disabled={!imageUrl || isUploading}
            >
              {isUploading ? "Upload..." : "Ajouter"}
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setIsOpen(false)}
              disabled={isUploading}
            >
              Annuler
            </Button>
          </div>
        </div>
      </div>
    </SimplePopover>
  );
};

const LinkPopover: React.FC<{ editor: Editor }> = ({ editor }) => {
  const [linkUrl, setLinkUrl] = useState("");
  const [linkText, setLinkText] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  const handleAddLink = () => {
    if (linkUrl) {
      if (linkText) {
        editor
          .chain()
          .focus()
          .insertContent(`<a href="${linkUrl}">${linkText}</a>`)
          .run();
      } else {
        editor.chain().focus().setLink({ href: linkUrl }).run();
      }
      setLinkUrl("");
      setLinkText("");
      setIsOpen(false);
    }
  };

  return (
    <SimplePopover
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      trigger={
        <Button 
          size="sm" 
          variant={editor.isActive('link') ? "solid" : "ghost"}
          color={editor.isActive('link') ? "primary" : "default"}
          title="Ajouter un lien"
        >
          <LinkIcon size={16} />
        </Button>
      }
    >
      <div className="p-4 min-w-80">
        <div className="flex flex-col gap-3">
          <h4 className="text-sm font-light">Ajouter un lien</h4>
          <Input
            placeholder="URL du lien"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            size="sm"
          />
          <Input
            placeholder="Texte du lien (optionnel)"
            value={linkText}
            onChange={(e) => setLinkText(e.target.value)}
            size="sm"
          />
          <div className="flex gap-2">
            <Button
              size="sm"
              color="primary"
              onClick={handleAddLink}
              disabled={!linkUrl}
            >
              Ajouter
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setIsOpen(false)}
            >
              Annuler
            </Button>
          </div>
        </div>
      </div>
    </SimplePopover>
  );
};

const YoutubePopover: React.FC<{ editor: Editor }> = ({ editor }) => {
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  const handleAddYoutube = () => {
    if (youtubeUrl) {
      editor.commands.setYoutubeVideo({
        src: youtubeUrl,
        width: 640,
        height: 480,
      });
      setYoutubeUrl("");
      setIsOpen(false);
    }
  };

  return (
    <SimplePopover
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      trigger={
        <Button size="sm" variant="ghost" title="Insérer une vidéo YouTube">
          <YoutubeIcon size={16} />
        </Button>
      }
    >
      <div className="p-4 min-w-80">
        <div className="flex flex-col gap-3">
          <h4 className="text-sm font-light">Ajouter une vidéo YouTube</h4>
          <Input
            placeholder="URL YouTube"
            value={youtubeUrl}
            onChange={(e) => setYoutubeUrl(e.target.value)}
            size="sm"
          />
          <div className="flex gap-2">
            <Button
              size="sm"
              color="primary"
              onClick={handleAddYoutube}
              disabled={!youtubeUrl}
            >
              Ajouter
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setIsOpen(false)}
            >
              Annuler
            </Button>
          </div>
        </div>
      </div>
    </SimplePopover>
  );
};

export const RichEditor: React.FC<RichEditorProps> = ({
  content = "",
  onChange,
  placeholder = "Commencez à écrire votre contenu...",
  className = "",
  editable = true
}) => {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Image.configure({
        HTMLAttributes: {
          class: 'max-w-full h-auto rounded-lg',
        },
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: 'text-primary hover:underline cursor-pointer',
        },
      }),
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      TextStyle,
      Color,
      Highlight.configure({
        multicolor: true,
      }),
      FontFamily,
      CodeBlock.configure({
        HTMLAttributes: {
          class: 'bg-gray-100 dark:bg-[#18181B] rounded-lg p-4 font-mono text-sm',
        },
      }),
      Youtube.configure({
        controls: false,
        nocookie: true,
      }),
    ],
    content,
    editable,
    immediatelyRender: false,
    onUpdate: ({ editor }) => {
      onChange?.(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class: `prose prose-sm sm:prose lg:prose-lg xl:prose-2xl mx-auto focus:outline-none min-h-[200px] ${className}`,
        spellcheck: 'false',
      },
    },
  });

  if (!editor) {
    return null;
  }

  if (!editable) {
    return (
      <div className={`prose prose-sm sm:prose lg:prose-lg xl:prose-2xl max-w-none ${className}`}>
        <EditorContent editor={editor} />
      </div>
    );
  }

  return (
    <div className="border border-gray-200 dark:border-[#27272A] rounded-lg overflow-hidden bg-white dark:bg-[#0E0E13]">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1 p-3 border-b border-gray-200 dark:border-[#27272A] bg-gray-50 dark:bg-[#18181B]">
        {/* Text Formatting */}
        <div className="flex items-center gap-1 border-r border-gray-200 dark:border-[#27272A] pr-2">
          <ToolbarButton
            editor={editor}
            action="bold"
            icon={<Bold size={16} />}
            title="Gras"
            isActive={(editor) => editor.isActive('bold')}
          />
          <ToolbarButton
            editor={editor}
            action="italic"
            icon={<Italic size={16} />}
            title="Italique"
            isActive={(editor) => editor.isActive('italic')}
          />
          <Button
            size="sm"
            variant={editor.isActive('highlight') ? "solid" : "ghost"}
            color={editor.isActive('highlight') ? "primary" : "default"}
            onClick={() => editor.chain().focus().toggleHighlight().run()}
            title="Surligner"
            className="min-w-unit-8 h-8"
          >
            <Highlighter size={16} />
          </Button>
        </div>

        {/* Lists */}
        <div className="flex items-center gap-1 border-r border-gray-200 dark:border-[#27272A] pr-2">
          <ToolbarButton
            editor={editor}
            action="bulletList"
            icon={<List size={16} />}
            title="Liste à puces"
            isActive={(editor) => editor.isActive('bulletList')}
          />
          <ToolbarButton
            editor={editor}
            action="orderedList"
            icon={<ListOrdered size={16} />}
            title="Liste numérotée"
            isActive={(editor) => editor.isActive('orderedList')}
          />
          <ToolbarButton
            editor={editor}
            action="blockquote"
            icon={<Quote size={16} />}
            title="Citation"
            isActive={(editor) => editor.isActive('blockquote')}
          />
        </div>

        {/* Alignment */}
        <div className="flex items-center gap-1 border-r border-gray-200 dark:border-[#27272A] pr-2">
          <ToolbarButton
            editor={editor}
            action="alignLeft"
            icon={<AlignLeft size={16} />}
            title="Aligner à gauche"
            isActive={(editor) => editor.isActive({ textAlign: 'left' })}
          />
          <ToolbarButton
            editor={editor}
            action="alignCenter"
            icon={<AlignCenter size={16} />}
            title="Centrer"
            isActive={(editor) => editor.isActive({ textAlign: 'center' })}
          />
          <ToolbarButton
            editor={editor}
            action="alignRight"
            icon={<AlignRight size={16} />}
            title="Aligner à droite"
            isActive={(editor) => editor.isActive({ textAlign: 'right' })}
          />
        </div>

        {/* Media */}
        <div className="flex items-center gap-1 border-r border-gray-200 dark:border-[#27272A] pr-2">
          <ImageUploadPopover editor={editor} />
          <LinkPopover editor={editor} />
          <YoutubePopover editor={editor} />
        </div>

        {/* Code */}
        <div className="flex items-center gap-1 border-r border-gray-200 dark:border-[#27272A] pr-2">
          <ToolbarButton
            editor={editor}
            action="codeBlock"
            icon={<Code size={16} />}
            title="Bloc de code"
            isActive={(editor) => editor.isActive('codeBlock')}
          />
        </div>

        {/* History */}
        <div className="flex items-center gap-1">
          <ToolbarButton
            editor={editor}
            action="undo"
            icon={<Undo size={16} />}
            title="Annuler"
          />
          <ToolbarButton
            editor={editor}
            action="redo"
            icon={<Redo size={16} />}
            title="Rétablir"
          />
        </div>
      </div>

      {/* Editor Content */}
      <div className="p-4 min-h-[300px]">
        <EditorContent 
          editor={editor} 
          placeholder={placeholder}
          className="focus:outline-none"
        />
      </div>
    </div>
  );
};

export default RichEditor;