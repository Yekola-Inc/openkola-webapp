"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Button } from "@/shared/components/ui/button";
import { Icons } from "@/shared/components/icons";
import { Tabs, Tab } from "@heroui/tabs";
import { Chip } from "@heroui/chip";
import { Progress } from "@heroui/progress";
import { Avatar } from "@heroui/avatar";
import { Input } from "@heroui/input";
import { Select, SelectItem } from "@heroui/select";
import { Spinner } from "@heroui/spinner";

// ========================================
// TYPES
// ========================================

interface PlatformStats {
  totalUsers: number;
  activeUsers: number;
  totalCourses: number;
  publishedCourses: number;
  totalEnrollments: number;
  revenue: {
    monthly: number;
    yearly: number;
  };
  growth: {
    users: number;
    courses: number;
    enrollments: number;
  };
}

interface UserManagement {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  role: "USER" | "CREATOR" | "ADMIN";
  status: "ACTIVE" | "SUSPENDED" | "BANNED";
  createdAt: string;
  lastActive?: string;
  coursesCreated?: number;
  coursesEnrolled?: number;
}

interface CourseManagement {
  id: string;
  title: string;
  creator: string;
  status: "DRAFT" | "PUBLISHED" | "UNPUBLISHED";
  type: string;
  level: string;
  enrollments: number;
  rating: number;
  createdAt: string;
  updatedAt: string;
}

interface Report {
  id: string;
  type: "content" | "user" | "technical";
  status: "pending" | "resolved" | "dismissed";
  reporter: string;
  subject: string;
  description: string;
  createdAt: string;
}

// ========================================
// COMPOSANT PRINCIPAL
// ========================================

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [users, setUsers] = useState<UserManagement[]>([]);
  const [courses, setCourses] = useState<CourseManagement[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterRole, setFilterRole] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");

  const { user } = useAuth();
  const router = useRouter();

  // ========================================
  // DONNÉES SIMULÉES
  // ========================================

  const mockStats: PlatformStats = {
    totalUsers: 12456,
    activeUsers: 3842,
    totalCourses: 248,
    publishedCourses: 186,
    totalEnrollments: 45789,
    revenue: {
      monthly: 28450,
      yearly: 341400
    },
    growth: {
      users: 12.5,
      courses: 8.3,
      enrollments: 18.7
    }
  };

  const mockUsers: UserManagement[] = [
    {
      id: "1",
      email: "marie.dubois@email.com",
      firstName: "Marie",
      lastName: "Dubois",
      role: "CREATOR",
      status: "ACTIVE",
      createdAt: "2024-01-10",
      lastActive: "2024-01-15",
      coursesCreated: 3,
      coursesEnrolled: 12
    },
    {
      id: "2",
      email: "jean.martin@email.com",
      firstName: "Jean",
      lastName: "Martin",
      role: "USER",
      status: "ACTIVE",
      createdAt: "2024-01-05",
      lastActive: "2024-01-14",
      coursesEnrolled: 8
    },
    {
      id: "3",
      email: "spam.user@email.com",
      firstName: "Spam",
      lastName: "User",
      role: "USER",
      status: "BANNED",
      createdAt: "2024-01-01",
      coursesEnrolled: 0
    }
  ];

  const mockCourses: CourseManagement[] = [
    {
      id: "1",
      title: "Mandarin pour débutants",
      creator: "Li Wei",
      status: "PUBLISHED",
      type: "LANGUAGE",
      level: "BEGINNER",
      enrollments: 234,
      rating: 4.8,
      createdAt: "2023-11-15",
      updatedAt: "2024-01-10"
    },
    {
      id: "2",
      title: "Culture japonaise avancée",
      creator: "Yuki Tanaka",
      status: "PUBLISHED",
      type: "CULTURE",
      level: "ADVANCED",
      enrollments: 89,
      rating: 4.6,
      createdAt: "2023-12-01",
      updatedAt: "2024-01-08"
    }
  ];

  const mockReports: Report[] = [
    {
      id: "1",
      type: "content",
      status: "pending",
      reporter: "user123@email.com",
      subject: "Contenu inapproprié dans le forum",
      description: "Un utilisateur a posté du spam dans la discussion du cours de mandarin",
      createdAt: "2024-01-14"
    },
    {
      id: "2",
      type: "technical",
      status: "resolved",
      reporter: "creator456@email.com",
      subject: "Problème upload vidéo",
      description: "Impossible d'uploader des vidéos de plus de 100MB",
      createdAt: "2024-01-13"
    }
  ];

  useEffect(() => {
    if (!user || user.role !== "ADMIN") {
      router.push("/");
      return;
    }

    loadAdminData();
  }, [user]);

  const loadAdminData = async () => {
    setIsLoading(true);
    // Simulation du chargement
    setTimeout(() => {
      setStats(mockStats);
      setUsers(mockUsers);
      setCourses(mockCourses);
      setReports(mockReports);
      setIsLoading(false);
    }, 1500);
  };

  // ========================================
  // ACTIONS
  // ========================================

  const handleUserAction = async (userId: string, action: "suspend" | "ban" | "activate") => {
    alert(`Action ${action} sur l'utilisateur ${userId}`);
    // Implémenter l'API call
  };

  const handleCourseAction = async (courseId: string, action: "publish" | "unpublish" | "delete") => {
    alert(`Action ${action} sur le cours ${courseId}`);
    // Implémenter l'API call
  };

  const handleReportAction = async (reportId: string, action: "resolve" | "dismiss") => {
    setReports(prev => prev.map(report => 
      report.id === reportId 
        ? { ...report, status: action === "resolve" ? "resolved" : "dismissed" }
        : report
    ));
  };

  // ========================================
  // FILTRAGE
  // ========================================

  const getFilteredUsers = () => {
    return users.filter(user => {
      const matchesSearch = user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          `${user.firstName} ${user.lastName}`.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesRole = filterRole === "all" || user.role === filterRole;
      const matchesStatus = filterStatus === "all" || user.status === filterStatus;
      return matchesSearch && matchesRole && matchesStatus;
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR'
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR');
  };

  // ========================================
  // RENDU
  // ========================================

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white dark:bg-black flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Spinner size="lg" color="primary" />
          <p className="text-gray-600 dark:text-gray-400">
            Chargement du tableau de bord administrateur...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-black">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-ai-title font-bold text-black dark:text-white mb-2">
            Tableau de bord administrateur
          </h1>
          <p className="text-gray-600 dark:text-gray-400 font-ai-body">
            Gérez la plateforme, les utilisateurs et le contenu
          </p>
        </div>

        {/* Statistiques globales */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card className="border border-gray-200 dark:border-gray-800">
              <CardBody className="p-6">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
                    <Icons.users className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <Chip 
                    size="sm" 
                    variant="flat"
                    className={stats.growth.users > 0 ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}
                  >
                    {stats.growth.users > 0 ? "+" : ""}{stats.growth.users}%
                  </Chip>
                </div>
                <h3 className="text-2xl font-ai-title font-bold text-black dark:text-white">
                  {stats.totalUsers.toLocaleString()}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Utilisateurs totaux
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {stats.activeUsers.toLocaleString()} actifs
                </p>
              </CardBody>
            </Card>

            <Card className="border border-gray-200 dark:border-gray-800">
              <CardBody className="p-6">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center">
                    <Icons.bookOpen className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                  </div>
                  <Chip 
                    size="sm" 
                    variant="flat"
                    className={stats.growth.courses > 0 ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}
                  >
                    {stats.growth.courses > 0 ? "+" : ""}{stats.growth.courses}%
                  </Chip>
                </div>
                <h3 className="text-2xl font-ai-title font-bold text-black dark:text-white">
                  {stats.totalCourses}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Cours totaux
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {stats.publishedCourses} publiés
                </p>
              </CardBody>
            </Card>

            <Card className="border border-gray-200 dark:border-gray-800">
              <CardBody className="p-6">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
                    <Icons.trendingUp className="w-5 h-5 text-green-600 dark:text-green-400" />
                  </div>
                  <Chip 
                    size="sm" 
                    variant="flat"
                    className={stats.growth.enrollments > 0 ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}
                  >
                    {stats.growth.enrollments > 0 ? "+" : ""}{stats.growth.enrollments}%
                  </Chip>
                </div>
                <h3 className="text-2xl font-ai-title font-bold text-black dark:text-white">
                  {stats.totalEnrollments.toLocaleString()}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Inscriptions
                </p>
              </CardBody>
            </Card>

            <Card className="border border-gray-200 dark:border-gray-800">
              <CardBody className="p-6">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 bg-yellow-100 dark:bg-yellow-900/30 rounded-full flex items-center justify-center">
                    <Icons.zap className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
                  </div>
                </div>
                <h3 className="text-2xl font-ai-title font-bold text-black dark:text-white">
                  {formatCurrency(stats.revenue.monthly)}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Revenus mensuels
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {formatCurrency(stats.revenue.yearly)} / an
                </p>
              </CardBody>
            </Card>
          </div>
        )}

        {/* Tabs de gestion */}
        <Tabs 
          selectedKey={activeTab} 
          onSelectionChange={(key) => setActiveTab(key as string)}
          className="w-full mb-6"
        >
          <Tab key="overview" title="Vue d'ensemble" />
          <Tab key="users" title="Utilisateurs" />
          <Tab key="courses" title="Cours" />
          <Tab key="reports" title="Signalements" />
          <Tab key="settings" title="Paramètres" />
        </Tabs>

        {/* Contenu des tabs */}
        {activeTab === "overview" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Activité récente */}
            <Card className="border border-gray-200 dark:border-gray-800">
              <CardHeader className="pb-3">
                <h3 className="text-lg font-ai-title font-semibold text-black dark:text-white">
                  Activité récente
                </h3>
              </CardHeader>
              <CardBody>
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <p className="text-sm text-gray-700 dark:text-gray-300">
                      5 nouveaux utilisateurs inscrits
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <p className="text-sm text-gray-700 dark:text-gray-300">
                      2 nouveaux cours publiés
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                    <p className="text-sm text-gray-700 dark:text-gray-300">
                      18 certificats générés aujourd'hui
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                    <p className="text-sm text-gray-700 dark:text-gray-300">
                      1 signalement en attente
                    </p>
                  </div>
                </div>
              </CardBody>
            </Card>

            {/* Graphique de croissance */}
            <Card className="border border-gray-200 dark:border-gray-800">
              <CardHeader className="pb-3">
                <h3 className="text-lg font-ai-title font-semibold text-black dark:text-white">
                  Croissance mensuelle
                </h3>
              </CardHeader>
              <CardBody>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-gray-600 dark:text-gray-400">Utilisateurs</span>
                      <span className="font-medium text-black dark:text-white">+{stats?.growth.users}%</span>
                    </div>
                    <Progress value={stats?.growth.users || 0} className="w-full" />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-gray-600 dark:text-gray-400">Cours</span>
                      <span className="font-medium text-black dark:text-white">+{stats?.growth.courses}%</span>
                    </div>
                    <Progress value={stats?.growth.courses || 0} className="w-full" />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-gray-600 dark:text-gray-400">Inscriptions</span>
                      <span className="font-medium text-black dark:text-white">+{stats?.growth.enrollments}%</span>
                    </div>
                    <Progress value={stats?.growth.enrollments || 0} className="w-full" />
                  </div>
                </div>
              </CardBody>
            </Card>
          </div>
        )}

        {activeTab === "users" && (
          <Card className="border border-gray-200 dark:border-gray-800">
            <CardHeader>
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 w-full">
                <h3 className="text-lg font-ai-title font-semibold text-black dark:text-white">
                  Gestion des utilisateurs
                </h3>
                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <Input
                    placeholder="Rechercher..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    startContent={<Icons.search className="w-4 h-4 text-gray-400" />}
                    className="w-full sm:w-64"
                  />
                  <Select
                    placeholder="Rôle"
                    selectedKeys={[filterRole]}
                    onSelectionChange={(keys) => setFilterRole(Array.from(keys)[0] as string)}
                    className="w-32"
                  >
                    <SelectItem key="all">Tous</SelectItem>
                    <SelectItem key="USER">User</SelectItem>
                    <SelectItem key="CREATOR">Creator</SelectItem>
                    <SelectItem key="ADMIN">Admin</SelectItem>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardBody>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-800">
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-700 dark:text-gray-300">
                        Utilisateur
                      </th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-700 dark:text-gray-300">
                        Rôle
                      </th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-700 dark:text-gray-300">
                        Statut
                      </th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-700 dark:text-gray-300">
                        Inscrit le
                      </th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-700 dark:text-gray-300">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {getFilteredUsers().map((user) => (
                      <tr key={user.id} className="border-b border-gray-100 dark:border-gray-900">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <Avatar
                              name={`${user.firstName} ${user.lastName}`}
                              size="sm"
                            />
                            <div>
                              <p className="text-sm font-medium text-black dark:text-white">
                                {user.firstName} {user.lastName}
                              </p>
                              <p className="text-xs text-gray-500">
                                {user.email}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <Chip
                            size="sm"
                            variant="flat"
                            color={
                              user.role === "ADMIN" ? "danger" :
                              user.role === "CREATOR" ? "primary" :
                              "default"
                            }
                          >
                            {user.role}
                          </Chip>
                        </td>
                        <td className="py-3 px-4">
                          <Chip
                            size="sm"
                            variant="flat"
                            className={
                              user.status === "ACTIVE" ? "bg-green-100 text-green-700" :
                              user.status === "SUSPENDED" ? "bg-yellow-100 text-yellow-700" :
                              "bg-red-100 text-red-700"
                            }
                          >
                            {user.status}
                          </Chip>
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-600 dark:text-gray-400">
                          {formatDate(user.createdAt)}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            {user.status === "ACTIVE" ? (
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleUserAction(user.id, "suspend")}
                              >
                                Suspendre
                              </Button>
                            ) : (
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleUserAction(user.id, "activate")}
                              >
                                Activer
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-red-600"
                              onClick={() => handleUserAction(user.id, "ban")}
                            >
                              Bannir
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardBody>
          </Card>
        )}

        {activeTab === "courses" && (
          <Card className="border border-gray-200 dark:border-gray-800">
            <CardHeader>
              <h3 className="text-lg font-ai-title font-semibold text-black dark:text-white">
                Gestion des cours
              </h3>
            </CardHeader>
            <CardBody>
              <div className="space-y-4">
                {courses.map((course) => (
                  <div key={course.id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                    <div className="flex-1">
                      <h4 className="font-ai-title font-semibold text-black dark:text-white">
                        {course.title}
                      </h4>
                      <div className="flex items-center gap-4 mt-2">
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          Par {course.creator}
                        </span>
                        <Chip size="sm" variant="flat">
                          {course.level}
                        </Chip>
                        <Chip
                          size="sm"
                          variant="flat"
                          className={
                            course.status === "PUBLISHED" ? "bg-green-100 text-green-700" :
                            course.status === "DRAFT" ? "bg-gray-100 text-gray-700" :
                            "bg-red-100 text-red-700"
                          }
                        >
                          {course.status}
                        </Chip>
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          {course.enrollments} inscrits • ⭐ {course.rating}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {course.status === "PUBLISHED" ? (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleCourseAction(course.id, "unpublish")}
                        >
                          Dépublier
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleCourseAction(course.id, "publish")}
                        >
                          Publier
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-red-600"
                        onClick={() => handleCourseAction(course.id, "delete")}
                      >
                        Supprimer
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardBody>
          </Card>
        )}

        {activeTab === "reports" && (
          <Card className="border border-gray-200 dark:border-gray-800">
            <CardHeader>
              <h3 className="text-lg font-ai-title font-semibold text-black dark:text-white">
                Signalements et rapports
              </h3>
            </CardHeader>
            <CardBody>
              <div className="space-y-4">
                {reports.map((report) => (
                  <div key={report.id} className="border border-gray-200 dark:border-gray-800 rounded-lg p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <Chip
                            size="sm"
                            variant="flat"
                            className={
                              report.type === "content" ? "bg-purple-100 text-purple-700" :
                              report.type === "user" ? "bg-blue-100 text-blue-700" :
                              "bg-orange-100 text-orange-700"
                            }
                          >
                            {report.type}
                          </Chip>
                          <Chip
                            size="sm"
                            variant="flat"
                            className={
                              report.status === "pending" ? "bg-yellow-100 text-yellow-700" :
                              report.status === "resolved" ? "bg-green-100 text-green-700" :
                              "bg-gray-100 text-gray-700"
                            }
                          >
                            {report.status}
                          </Chip>
                        </div>
                        <h4 className="font-ai-title font-semibold text-black dark:text-white mb-1">
                          {report.subject}
                        </h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                          {report.description}
                        </p>
                        <p className="text-xs text-gray-500">
                          Signalé par {report.reporter} le {formatDate(report.createdAt)}
                        </p>
                      </div>
                      {report.status === "pending" && (
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="primary"
                            onClick={() => handleReportAction(report.id, "resolve")}
                          >
                            Résoudre
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleReportAction(report.id, "dismiss")}
                          >
                            Rejeter
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardBody>
          </Card>
        )}

        {activeTab === "settings" && (
          <Card className="border border-gray-200 dark:border-gray-800">
            <CardHeader>
              <h3 className="text-lg font-ai-title font-semibold text-black dark:text-white">
                Paramètres de la plateforme
              </h3>
            </CardHeader>
            <CardBody>
              <div className="space-y-6">
                <div>
                  <h4 className="font-medium text-black dark:text-white mb-3">
                    Paramètres généraux
                  </h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        Mode maintenance
                      </span>
                      <Button size="sm" variant="outline">
                        Désactivé
                      </Button>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        Inscriptions ouvertes
                      </span>
                      <Button size="sm" variant="outline">
                        Activé
                      </Button>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        Modération automatique
                      </span>
                      <Button size="sm" variant="outline">
                        Activé
                      </Button>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-black dark:text-white mb-3">
                    Limites et quotas
                  </h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        Taille max upload vidéo
                      </span>
                      <span className="text-sm font-medium">500 MB</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        Cours max par créateur
                      </span>
                      <span className="text-sm font-medium">10</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        Inscriptions max par cours
                      </span>
                      <span className="text-sm font-medium">Illimité</span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-200 dark:border-gray-800">
                  <Button variant="primary">
                    Sauvegarder les paramètres
                  </Button>
                </div>
              </div>
            </CardBody>
          </Card>
        )}
      </div>
    </div>
  );
}