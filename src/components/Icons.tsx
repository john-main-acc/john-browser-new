import {
  ArrowLeft,
  ArrowRight,
  Bell,
  BookOpen,
  Bookmark,
  Calculator,
  ChevronLeft,
  ChevronRight,
  Clock,
  Edit3,
  Flag,
  FlaskConical,
  Gamepad2,
  Globe,
  Mail,
  Menu,
  MessageSquare,
  Music,
  NotebookPen,
  Play,
  Plus,
  Search,
  Settings,
  Shield,
  Sigma,
  Star,
  ThumbsUp,
  Trash2,
  Tv,
  User,
  X,
  Zap,
} from 'lucide-react';
import { USER_ICON_IMAGES } from '../../shared/knowledge';

export type JohnIconName =
  | 'globe'
  | 'back'
  | 'forward'
  | 'plus'
  | 'star'
  | 'bell'
  | 'menu'
  | 'search'
  | 'atom'
  | 'flask'
  | 'calculator'
  | 'logic'
  | 'book'
  | 'tv'
  | 'mail'
  | 'math'
  | 'chem'
  | 'close'
  | 'user'
  | 'bookmark'
  | 'history'
  | 'settings'
  | 'shield'
  | 'edit'
  | 'flag'
  | 'prev'
  | 'next'
  | 'thumbsUp'
  | 'comment'
  | 'play'
  | 'trash'
  | 'music'
  | 'notebook'
  | 'games'
  | 'zap';

export function JohnIcon({
  name,
  size = 20,
  filled = false,
}: {
  name: JohnIconName;
  size?: number;
  filled?: boolean;
}) {
  if (name === 'atom' || name === 'logic') {
    return (
      <span className="ui-icon-holder">
        <img className="ui-icon-image" src={USER_ICON_IMAGES[name]} alt="" aria-hidden="true" />
      </span>
    );
  }

  const props = { size, strokeWidth: 2.1, 'aria-hidden': true as const };

  switch (name) {
    case 'globe':
      return <Globe {...props} />;
    case 'back':
    case 'prev':
      return <ChevronLeft {...props} />;
    case 'forward':
    case 'next':
      return <ChevronRight {...props} />;
    case 'plus':
      return <Plus {...props} />;
    case 'star':
      return <Star {...props} fill={filled ? 'currentColor' : 'none'} />;
    case 'bell':
      return <Bell {...props} />;
    case 'menu':
      return <Menu {...props} />;
    case 'search':
      return <Search {...props} />;
    case 'flask':
    case 'chem':
      return <FlaskConical {...props} />;
    case 'calculator':
      return <Calculator {...props} />;
    case 'book':
      return <BookOpen {...props} />;
    case 'tv':
      return <Tv {...props} strokeWidth={2.4} />;
    case 'mail':
      return <Mail {...props} />;
    case 'math':
      return <Sigma {...props} />;
    case 'close':
      return <X {...props} />;
    case 'user':
      return <User {...props} />;
    case 'bookmark':
      return <Bookmark {...props} />;
    case 'history':
      return <Clock {...props} />;
    case 'settings':
      return <Settings {...props} />;
    case 'shield':
      return <Shield {...props} />;
    case 'edit':
      return <Edit3 {...props} />;
    case 'flag':
      return <Flag {...props} />;
    case 'thumbsUp':
      return <ThumbsUp {...props} fill={filled ? 'currentColor' : 'none'} />;
    case 'comment':
      return <MessageSquare {...props} />;
    case 'play':
      return <Play {...props} fill={filled ? 'currentColor' : 'none'} />;
    case 'trash':
      return <Trash2 {...props} />;
    case 'music':
      return <Music {...props} />;
    case 'notebook':
      return <NotebookPen {...props} />;
    case 'games':
      return <Gamepad2 {...props} />;
    case 'zap':
      return <Zap {...props} />;
    default:
      return <ArrowRight {...props} />;
  }
}

export { ArrowLeft, ArrowRight };
