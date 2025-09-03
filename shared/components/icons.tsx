import {
  // Navigation & UI
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronUpIcon,
  XMarkIcon,
  Bars3Icon,
  MagnifyingGlassIcon,

  // Auth & User
  UserIcon,
  LockClosedIcon,
  EnvelopeIcon,
  EyeIcon,
  EyeSlashIcon,
  ShieldCheckIcon,

  // Course & Learning
  BookOpenIcon,
  PlayIcon,
  PauseIcon,
  StopIcon,
  SpeakerWaveIcon,
  SpeakerXMarkIcon,
  MicrophoneIcon,
  DocumentTextIcon,
  VideoCameraIcon,
  PhotoIcon,
  DocumentArrowDownIcon,

  // Actions & Status
  PlusIcon,
  PencilIcon,
  TrashIcon,
  CheckIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  LightBulbIcon,
  ArrowsPointingOutIcon,
  ArrowPathIcon,
  BookmarkIcon,
  ExclamationCircleIcon,
  HomeIcon,

  // Social & Community
  ChatBubbleLeftIcon,
  HeartIcon,
  StarIcon,
  ShareIcon,

  // Settings & System
  Cog6ToothIcon,
  BellIcon,
  SunIcon,
  MoonIcon,
  ComputerDesktopIcon,
  GlobeAltIcon,

  // Statistics & Analytics
  ChartBarIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,

  // File & Upload
  ArrowUpTrayIcon,
  FolderIcon,
  DocumentIcon,
} from "@heroicons/react/24/outline";

import {
  // Filled versions pour les états actifs
  StarIcon as StarIconSolid,
  HeartIcon as HeartIconSolid,
  CheckCircleIcon as CheckCircleIconSolid,
  XCircleIcon as XCircleIconSolid,
  PlayIcon as PlayIconSolid,
  PauseIcon as PauseIconSolid,
  MicrophoneIcon as MicrophoneIconSolid,
} from "@heroicons/react/24/solid";

// Icônes supplémentaires de Lucide pour compléter
import {
  Shield,
  Lock,
  Unlock,
  Globe,
  Languages,
  BookOpen,
  GraduationCap,
  Trophy,
  Target,
  Users,
  MessageCircle,
  Send,
  Download,
  Upload,
  FileText,
  Image,
  Video,
  Music,
  Headphones,
  Volume2,
  VolumeX,
  SkipBack,
  SkipForward,
  RotateCcw,
  RotateCw,
  Settings,
  Filter,
  SortAsc,
  SortDesc,
  Calendar,
  MapPin,
  Flag,
  Award,
  Zap,
  Coffee,
  Save,
  Lightbulb,
  Rocket,
  Sparkles,
  Activity,
  BarChart3,
  TrendingUp,
  TrendingDown,
  PieChart,
  Triangle,
  LayoutDashboard,
  HelpCircle,
  LogOut,
  Printer,
  Flame,
  Command,
} from "lucide-react";

// ========================================
// TYPES D'ICÔNES
// ========================================

export interface IconProps {
  className?: string;
  size?: number | string;
}

// ========================================
// ICÔNES NAVIGATION
// ========================================

export const Icons = {
  // Navigation
  chevronDown: ChevronDownIcon,
  chevronLeft: ChevronLeftIcon,
  chevronRight: ChevronRightIcon,
  chevronUp: ChevronUpIcon,
  close: XMarkIcon,
  menu: Bars3Icon,
  search: MagnifyingGlassIcon,

  // Auth & Security
  user: UserIcon,
  lock: LockClosedIcon,
  email: EnvelopeIcon,
  eye: EyeIcon,
  eyeSlash: EyeSlashIcon,
  shield: ShieldCheckIcon,
  security: Shield,
  unlock: Unlock,

  // Course & Learning
  book: BookOpenIcon,
  bookOpen: BookOpen,
  graduation: GraduationCap,
  play: PlayIcon,
  playFilled: PlayIconSolid,
  pause: PauseIcon,
  pauseFilled: PauseIconSolid,
  stop: StopIcon,
  speaker: SpeakerWaveIcon,
  speakerOff: SpeakerXMarkIcon,
  microphone: MicrophoneIcon,
  microphoneFilled: MicrophoneIconSolid,
  volume: Volume2,
  volumeOff: VolumeX,
  document: DocumentTextIcon,
  video: VideoCameraIcon,
  videoFile: Video,
  photo: PhotoIcon,
  image: Image,
  download: DocumentArrowDownIcon,
  downloadIcon: Download,
  headphones: Headphones,

  // Media Controls
  skipBack: SkipBack,
  skipForward: SkipForward,
  rotateLeft: RotateCcw,
  rotateRight: RotateCw,

  // Actions
  plus: PlusIcon,
  edit: PencilIcon,
  delete: TrashIcon,
  check: CheckIcon,
  checkCircle: CheckCircleIcon,
  checkCircleFilled: CheckCircleIconSolid,
  warning: ExclamationTriangleIcon,
  info: InformationCircleIcon,
  error: XCircleIcon,
  errorFilled: XCircleIconSolid,
  clock: ClockIcon,
  calendar: Calendar,
  lightBulb: LightBulbIcon,
  maximize: ArrowsPointingOutIcon,
  repeat: ArrowPathIcon,
  refresh: ArrowPathIcon,
  bookmark: BookmarkIcon,
  alertCircle: ExclamationCircleIcon,
  home: HomeIcon,
  save: Save,

  // Social & Community
  chat: ChatBubbleLeftIcon,
  message: MessageCircle,
  heart: HeartIcon,
  heartFilled: HeartIconSolid,
  star: StarIcon,
  starFilled: StarIconSolid,
  share: ShareIcon,
  send: Send,
  users: Users,

  // Settings & Theme
  settings: Cog6ToothIcon,
  settingsIcon: Settings,
  notification: BellIcon,
  bell: BellIcon,
  sun: SunIcon,
  moon: MoonIcon,
  computer: ComputerDesktopIcon,
  globe: GlobeAltIcon,
  command: Command,
  globeIcon: Globe,
  languages: Languages,

  // Status & Progress
  trophy: Trophy,
  target: Target,
  award: Award,
  activity: Activity,

  // Statistics
  chart: ChartBarIcon,
  chartBar: BarChart3,
  trendingUp: ArrowTrendingUpIcon,
  trendingUpIcon: TrendingUp,
  trendingDown: ArrowTrendingDownIcon,
  trendingDownIcon: TrendingDown,
  pieChart: PieChart,

  // Files & Upload
  upload: ArrowUpTrayIcon,
  uploadIcon: Upload,
  folder: FolderIcon,
  file: DocumentIcon,
  fileText: FileText,
  music: Music,

  // UI Enhancement
  filter: Filter,
  sortAsc: SortAsc,
  sortDesc: SortDesc,
  location: MapPin,
  flag: Flag,

  // Brand & Fun
  zap: Zap,
  coffee: Coffee,
  lightbulb: Lightbulb,
  rocket: Rocket,
  sparkles: Sparkles,
  triangle: Triangle,
  fire: Flame,

  // User Actions
  dashboard: LayoutDashboard,
  help: HelpCircle,
  logout: LogOut,
  printer: Printer,
};

// ========================================
// COMPOSANTS D'ICÔNES TYPÉS
// ========================================

export const Icon = ({
  name,
  className = "h-5 w-5",
  ...props
}: {
  name: keyof typeof Icons;
  className?: string;
} & React.ComponentProps<"svg">) => {
  const IconComponent = Icons[name];
  return <IconComponent className={className} {...props} />;
};

// ========================================
// ICÔNES SPÉCIALISÉES AVEC CONTEXTE
// ========================================

export const CourseTypeIcon = ({
  type,
  className,
}: {
  type: string;
  className?: string;
}) => {
  switch (type.toLowerCase()) {
    case "language":
      return <Icons.languages className={className} />;
    case "culture":
      return <Icons.globeIcon className={className} />;
    default:
      return <Icons.book className={className} />;
  }
};

export const LessonTypeIcon = ({
  type,
  className,
}: {
  type: string;
  className?: string;
}) => {
  switch (type.toLowerCase()) {
    case "video":
      return <Icons.videoFile className={className} />;
    case "audio":
      return <Icons.headphones className={className} />;
    case "text":
      return <Icons.fileText className={className} />;
    default:
      return <Icons.document className={className} />;
  }
};

export const RatingStars = ({
  rating,
  maxRating = 5,
  className = "h-4 w-4",
  showEmpty = true,
}: {
  rating: number;
  maxRating?: number;
  className?: string;
  showEmpty?: boolean;
}) => {
  return (
    <div className="flex items-center space-x-0.5">
      {Array.from({ length: maxRating }, (_, i) => (
        <div key={i}>
          {i < Math.floor(rating) ? (
            <Icons.starFilled className={`${className} text-yellow-400`} />
          ) : i < rating ? (
            <div className="relative">
              <Icons.star className={`${className} text-yellow-400`} />
              <Icons.starFilled
                className={`${className} text-yellow-400 absolute inset-0`}
                style={{
                  clipPath: `inset(0 ${100 - (rating % 1) * 100}% 0 0)`,
                }}
              />
            </div>
          ) : showEmpty ? (
            <Icons.star className={`${className} text-gray-300`} />
          ) : null}
        </div>
      ))}
    </div>
  );
};

export const LoadingSpinner = ({
  className = "h-4 w-4",
}: {
  className?: string;
}) => (
  <div
    className={`${className} animate-spin border-2 border-current border-t-transparent rounded-full`}
  />
);

export default Icons;
