"use client";

import { useState, useEffect } from "react";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Button } from "@/shared/components/ui/button";
import { Icons } from "@/shared/components/icons";
import { Avatar } from "@heroui/avatar";
import { Input } from "@heroui/input";
// import { Textarea } from "@heroui/textarea";
import { Chip } from "@heroui/chip";
import { Divider } from "@heroui/divider";
import { Tabs, Tab } from "@heroui/tabs";
import { Spinner } from "@heroui/spinner";

// ========================================
// TYPES
// ========================================

interface ForumPost {
  id: string;
  title: string;
  content: string;
  author: {
    name: string;
    avatar?: string;
    level: string;
  };
  createdAt: string;
  updatedAt: string;
  likes: number;
  replies: number;
  tags: string[];
  isLiked?: boolean;
  isPinned?: boolean;
}

interface Reply {
  id: string;
  content: string;
  author: {
    name: string;
    avatar?: string;
    level: string;
  };
  createdAt: string;
  likes: number;
  isLiked?: boolean;
}

interface DiscussionForumProps {
  courseId?: string;
  type?: "course" | "general";
  allowPosting?: boolean;
}

// ========================================
// COMPOSANT PRINCIPAL
// ========================================

export function DiscussionForum({
  courseId,
  type = "general",
  allowPosting = true
}: DiscussionForumProps) {
  const [posts, setPosts] = useState<ForumPost[]>([]);
  const [replies, setReplies] = useState<{ [postId: string]: Reply[] }>({});
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all");
  const [selectedPost, setSelectedPost] = useState<string | null>(null);
  const [showNewPostForm, setShowNewPostForm] = useState(false);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);

  // Formulaire nouveau post
  const [newPostTitle, setNewPostTitle] = useState("");
  const [newPostContent, setNewPostContent] = useState("");
  const [newPostTags, setNewPostTags] = useState<string[]>([]);
  const [isPosting, setIsPosting] = useState(false);

  // Formulaire réponse
  const [replyContent, setReplyContent] = useState("");
  const [isReplying, setIsReplying] = useState(false);

  // ========================================
  // DONNÉES SIMULÉES (to be replaced by API)
  // ========================================

  const mockPosts: ForumPost[] = [
    {
      id: "1",
      title: "Difficulté avec la prononciation des tons en mandarin",
      content: "Bonjour tout le monde ! Je suis au module 3 et j'ai vraiment du mal with thes tons. Avez-vous des conseils ou des exercices qui vous ont aidés ?",
      author: {
        name: "Marie Dubois",
        avatar: "",
        level: "Intermédiaire"
      },
      createdAt: "2024-01-15T10:30:00Z",
      updatedAt: "2024-01-15T10:30:00Z",
      likes: 12,
      replies: 5,
      tags: ["prononciation", "tons", "mandarin"],
      isLiked: false,
      isPinned: true
    },
    {
      id: "2", 
      title: "Ressources supplémentaires for the culture japonaise",
      content: "Salut ! Je cherche des ressources complémentaires pour mieux comprendre la culture japonaise. Des recommandations de films, livres ou sites web ?",
      author: {
        name: "Thomas Laurent",
        avatar: "",
        level: "Débutant"
      },
      createdAt: "2024-01-14T15:20:00Z",
      updatedAt: "2024-01-14T15:20:00Z",
      likes: 8,
      replies: 3,
      tags: ["culture", "japonais", "ressources"],
      isLiked: true
    },
    {
      id: "3",
      title: "Groupe d'étude en ligne - Espagnol niveau débutant",
      content: "Je propose de créer un groupe d'étude pour pratiquer l'espagnol ensemble. Qui serait intéressé pour des sessions hebdomadaires ?",
      author: {
        name: "Sofia Martinez",
        avatar: "",
        level: "Avancé"
      },
      createdAt: "2024-01-13T09:15:00Z",
      updatedAt: "2024-01-13T09:15:00Z",
      likes: 15,
      replies: 8,
      tags: ["groupe-etude", "espagnol", "debutant"],
      isLiked: false
    }
  ];

  const mockReplies: { [postId: string]: Reply[] } = {
    "1": [
      {
        id: "r1",
        content: "Salut Marie ! Pour les tons, je recommande l'app Tone Perfect. Elle aide vraiment à distinguer les 4 tons du mandarin.",
        author: {
          name: "Li Wei",
          avatar: "",
          level: "Avancé"
        },
        createdAt: "2024-01-15T11:00:00Z",
        likes: 3,
        isLiked: false
      }
    ]
  };

  useEffect(() => {
    loadPosts();
  }, [activeTab]);

  // ========================================
  // CHARGEMENT DES DONNÉES
  // ========================================

  const loadPosts = async () => {
    setIsLoading(true);
    // Simulation API call
    setTimeout(() => {
      setPosts(mockPosts);
      setReplies(mockReplies);
      setIsLoading(false);
    }, 1000);
  };

  // ========================================
  // ACTIONS
  // ========================================

  const handleLike = async (postId: string) => {
    setPosts(prev => prev.map(post => 
      post.id === postId 
        ? { 
            ...post, 
            isLiked: !post.isLiked,
            likes: post.isLiked ? post.likes - 1 : post.likes + 1
          }
        : post
    ));
  };

  const handleNewPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostTitle.trim() || !newPostContent.trim()) return;

    setIsPosting(true);
    // Simulation API call
    setTimeout(() => {
      const newPost: ForumPost = {
        id: Date.now().toString(),
        title: newPostTitle,
        content: newPostContent,
        author: {
          name: "Vous",
          level: "Étudiant"
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        likes: 0,
        replies: 0,
        tags: newPostTags,
        isLiked: false
      };

      setPosts(prev => [newPost, ...prev]);
      setNewPostTitle("");
      setNewPostContent("");
      setNewPostTags([]);
      setShowNewPostForm(false);
      setIsPosting(false);
    }, 1500);
  };

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyContent.trim() || !replyingTo) return;

    setIsReplying(true);
    // Simulation API call
    setTimeout(() => {
      const newReply: Reply = {
        id: Date.now().toString(),
        content: replyContent,
        author: {
          name: "Vous",
          level: "Étudiant"
        },
        createdAt: new Date().toISOString(),
        likes: 0,
        isLiked: false
      };

      setReplies(prev => ({
        ...prev,
        [replyingTo]: [...(prev[replyingTo] || []), newReply]
      }));

      // Incrémenter le nombre de réponses du post
      setPosts(prev => prev.map(post =>
        post.id === replyingTo
          ? { ...post, replies: post.replies + 1 }
          : post
      ));

      setReplyContent("");
      setReplyingTo(null);
      setIsReplying(false);
    }, 1000);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));

    if (diffInHours < 1) return "À l'instant";
    if (diffInHours < 24) return `${diffInHours}h`;
    if (diffInHours < 48) return "Hier";
    return date.toLocaleDateString("fr-FR");
  };

  // ========================================
  // FILTRAGE
  // ========================================

  const getFilteredPosts = () => {
    switch (activeTab) {
      case "popular":
        return posts.sort((a, b) => b.likes - a.likes);
      case "recent":
        return posts.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      case "pinned":
        return posts.filter(post => post.isPinned);
      default:
        return posts;
    }
  };

  // ========================================
  // ÉTATS DE CHARGEMENT
  // ========================================

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="flex flex-col items-center gap-4">
          <Spinner size="lg" color="primary" />
          <p className="text-gray-600 dark:text-gray-400">
            Chargement des discussions...
          </p>
        </div>
      </div>
    );
  }

  // ========================================
  // RENDU PRINCIPAL
  // ========================================

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-ai-title font-bold text-black dark:text-white">
            {type === "course" ? "Discussion du cours" : "Forum de la communauté"}
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            Échangez avec d'autres apprenants et partagez vos expériences
          </p>
        </div>

        {allowPosting && (
          <Button
            variant="primary"
            onClick={() => setShowNewPostForm(true)}
            startContent={<Icons.plus className="w-4 h-4" />}
          >
            Nouveau post
          </Button>
        )}
      </div>

      {/* Tabs de filtrage */}
      <Tabs 
        selectedKey={activeTab} 
        onSelectionChange={(key) => setActiveTab(key as string)}
        className="w-full"
      >
        <Tab key="all" title="Tous les posts" />
        <Tab key="recent" title="Récents" />
        <Tab key="popular" title="Populaires" />
        <Tab key="pinned" title="Épinglés" />
      </Tabs>

      {/* Formulaire nouveau post */}
      {showNewPostForm && (
        <Card className="border border-ai/20">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between w-full">
              <h3 className="text-lg font-ai-title font-semibold">
                Create a new post
              </h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowNewPostForm(false)}
              >
                <Icons.close className="w-4 h-4" />
              </Button>
            </div>
          </CardHeader>
          <CardBody>
            <form onSubmit={handleNewPost} className="space-y-4">
              <Input
                label="Titre"
                value={newPostTitle}
                onChange={(e) => setNewPostTitle(e.target.value)}
                placeholder="Décrivez votre question ou sujet..."
                required
              />
              
              <textarea
                className="w-full p-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-black text-black dark:text-white resize-none focus:outline-none focus:ring-2 focus:ring-ai/20 focus:border-ai"
                value={newPostContent}
                onChange={(e) => setNewPostContent(e.target.value)}
                placeholder="Développez votre question, partagez votre expérience..."
                rows={6}
                required
              />

              <div className="flex justify-end gap-2">
                <Button
                  variant="ghost"
                  onClick={() => setShowNewPostForm(false)}
                >
                  Annuler
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  isLoading={isPosting}
                >
                  Publier
                </Button>
              </div>
            </form>
          </CardBody>
        </Card>
      )}

      {/* Liste des posts */}
      <div className="space-y-4">
        {getFilteredPosts().map((post) => (
          <Card key={post.id} className="border border-gray-200 dark:border-gray-800">
            <CardBody className="p-6">
              {/* En-tête du post */}
              <div className="flex items-start gap-3 mb-4">
                <Avatar
                  name={post.author.name}
                  size="md"
                  className="flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-ai-body font-semibold text-black dark:text-white">
                      {post.author.name}
                    </h4>
                    <Chip size="sm" variant="flat" color="primary">
                      {post.author.level}
                    </Chip>
                    {post.isPinned && (
                      <Chip size="sm" variant="flat" className="bg-yellow-100 text-yellow-700">
                        📌 Épinglé
                      </Chip>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {formatDate(post.createdAt)}
                  </p>
                </div>
              </div>

              {/* Titre et contenu */}
              <h3 className="text-lg font-ai-title font-semibold text-black dark:text-white mb-2">
                {post.title}
              </h3>
              <p className="text-gray-700 dark:text-gray-300 mb-4 line-clamp-3">
                {post.content}
              </p>

              {/* Tags */}
              {post.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {post.tags.map((tag) => (
                    <Chip
                      key={tag}
                      size="sm"
                      variant="flat"
                      className="text-xs bg-gray-100 dark:bg-gray-800"
                    >
                      #{tag}
                    </Chip>
                  ))}
                </div>
              )}

              {/* Actions */}
              <div className="flex items-center gap-4">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleLike(post.id)}
                  startContent={
                    <Icons.heart 
                      className={`w-4 h-4 ${
                        post.isLiked 
                          ? "text-red-500 fill-current" 
                          : "text-gray-500"
                      }`} 
                    />
                  }
                >
                  {post.likes}
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setReplyingTo(post.id)}
                  startContent={<Icons.message className="w-4 h-4" />}
                >
                  {post.replies} réponses
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    // Partager le post
                    navigator.share?.({
                      title: post.title,
                      text: post.content,
                      url: window.location.href
                    });
                  }}
                  startContent={<Icons.share className="w-4 h-4" />}
                >
                  Partager
                </Button>
              </div>

              {/* Réponses */}
              {replies[post.id] && replies[post.id].length > 0 && (
                <>
                  <Divider className="my-4" />
                  <div className="space-y-3">
                    {replies[post.id].map((reply) => (
                      <div key={reply.id} className="flex gap-3 pl-4 border-l-2 border-gray-200 dark:border-gray-700">
                        <Avatar
                          name={reply.author.name}
                          size="sm"
                          className="flex-shrink-0"
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-ai-body font-medium text-sm">
                              {reply.author.name}
                            </span>
                            <Chip size="sm" variant="flat">
                              {reply.author.level}
                            </Chip>
                            <span className="text-xs text-gray-500">
                              {formatDate(reply.createdAt)}
                            </span>
                          </div>
                          <p className="text-sm text-gray-700 dark:text-gray-300">
                            {reply.content}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {/* Formulaire de réponse */}
              {replyingTo === post.id && (
                <>
                  <Divider className="my-4" />
                  <form onSubmit={handleReply} className="space-y-3">
                    <textarea
                      className="w-full p-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-black text-black dark:text-white resize-none focus:outline-none focus:ring-2 focus:ring-ai/20 focus:border-ai"
                      placeholder="Écrivez votre réponse..."
                      value={replyContent}
                      onChange={(e) => setReplyContent(e.target.value)}
                      rows={3}
                      required
                    />
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setReplyingTo(null)}
                      >
                        Annuler
                      </Button>
                      <Button
                        type="submit"
                        variant="primary"
                        size="sm"
                        isLoading={isReplying}
                      >
                        Répondre
                      </Button>
                    </div>
                  </form>
                </>
              )}
            </CardBody>
          </Card>
        ))}
      </div>

      {/* Message vide */}
      {getFilteredPosts().length === 0 && (
        <div className="text-center py-12">
          <Icons.message className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-ai-title font-semibold text-black dark:text-white mb-2">
            Aucune discussion
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            {activeTab === "pinned" 
              ? "Aucun post épinglé pour le moment"
              : "Soyez le premier à démarrer une discussion !"}
          </p>
          {allowPosting && activeTab !== "pinned" && (
            <Button
              variant="primary"
              onClick={() => setShowNewPostForm(true)}
              startContent={<Icons.plus className="w-4 h-4" />}
            >
              Create le premier post
            </Button>
          )}
        </div>
      )}
    </div>
  );
}