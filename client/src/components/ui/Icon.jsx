import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  PhoneOff,
  MessageSquare,
  Send,
  MonitorUp,
  Star,
  Search,
  Bell,
  Calendar,
  ClipboardList,
  User,
  Stethoscope,
  TrendingUp,
  Flame,
  ArrowRight,
  ArrowUpRight,
  Check,
  X,
  Plus,
  MoreHorizontal,
  Filter,
  Sparkles,
  Moon,
  Heart,
  Shield,
  Clock,
  MapPin,
  Zap,
  LayoutDashboard,
  LayoutGrid,
  Smile,
  Brain,
  Settings,
  Globe,
  SignalHigh,
  Hand,
  Award,
  Leaf,
} from "lucide-react";
import { cn } from "../../lib/utils";

const ICONS = {
  mic: Mic,
  micOff: MicOff,
  video: Video,
  videoOff: VideoOff,
  phoneOff: PhoneOff,
  chat: MessageSquare,
  message: MessageSquare,
  send: Send,
  screen: MonitorUp,
  star: Star,
  search: Search,
  bell: Bell,
  calendar: Calendar,
  clipboard: ClipboardList,
  user: User,
  stethoscope: Stethoscope,
  trending: TrendingUp,
  flame: Flame,
  arrow: ArrowRight,
  arrowUpRight: ArrowUpRight,
  check: Check,
  x: X,
  plus: Plus,
  more: MoreHorizontal,
  filter: Filter,
  sparkles: Sparkles,
  moon: Moon,
  heart: Heart,
  shield: Shield,
  clock: Clock,
  pin: MapPin,
  zap: Zap,
  layout: LayoutDashboard,
  grid: LayoutGrid,
  cam: Video,
  smile: Smile,
  brain: Brain,
  settings: Settings,
  globe: Globe,
  signal: SignalHigh,
  hand: Hand,
  award: Award,
  leaf: Leaf,
};

export function Icon({ name, size = 20, className = "", strokeWidth = 1.75, ...rest }) {
  const Component = ICONS[name];
  if (!Component) {
    if (typeof window !== "undefined" && import.meta.env?.DEV) {
      console.warn(`<Icon> received unknown name="${name}"`);
    }
    return null;
  }
  return (
    <Component
      size={size}
      strokeWidth={strokeWidth}
      className={cn(className)}
      aria-hidden="true"
      {...rest}
    />
  );
}

export default Icon;
