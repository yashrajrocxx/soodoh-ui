import React from 'react';
export {
  WarningDiamond as AlertTriangle,
  ArrowDown,
  ArrowUp,
  ArrowsVertical as ArrowUpDown,
  AudioWaveform as AudioLines,
  Bell,
  BookOpen as Book,
  Cpu as Brain,
  Bug,
  Building as Building2,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleQuestion as CircleHelp,
  Clock,
  Compass,
  Copy,
  ExternalLink,
  FileText,
  Upload as FileUp,
  Filter,
  TestTube as FlaskConical,
  Folder,
  FolderPlus,
  SpeedFast as Gauge,
  GitPullRequest,
  Globe,
  Hash,
  Key as KeyRound,
  Laptop,
  Lock,
  Logout as LogOut,
  Message as MessageSquare,
  MessageText as MessagesSquare,
  Mic,
  MicOff,
  Moon,
  MoreHorizontal,
  MoreVertical,
  Layout as PanelLeft,
  Attachment as Paperclip,
  Pencil,
  MapPin as Pin,
  Play,
  Plug,
  Plus,
  Reload as RotateCcw,
  Search,
  SettingsCog as Settings,
  Share as Share2,
  Shield,
  Shield as ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Code as SquareCode,
  PenSquare as SquarePen,
  Store,
  Sun,
  Terminal,
  ThumbsDown,
  ThumbsUp,
  Trash as Trash2,
  Upload,
  User,
  Volume2,
  VolumeX,
  Close as X,
  Zap,
  Menu,
  Grid2x22,
  Spinner,
  Send,
} from 'pixelarticons/react';

/**
 * Crisp 24x24 pixel-grid Ghost icon matching the exact 2px rhythm of pixelarticons
 * (pixelarticons v2.4 does not ship a Ghost glyph).
 */
export function Ghost(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
      {...props}
    >
      <path d="M8 2h8v2H8zm-2 2h2v2H6zm10 0h2v2h-2zM4 6h2v14H4zm14 0h2v14h-2zM6 18h2v2H6zm2-2h2v2H8zm2 2h4v2h-4zm4-2h2v2h-2zm2 2h2v2h-2zM8 9h2v3H8zm6 0h2v3h-2z" />
    </svg>
  );
}
