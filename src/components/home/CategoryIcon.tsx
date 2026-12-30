import {
  Building2,
  Camera,
  Sparkles,
  Utensils,
  Flower2,
  Palette,
  CalendarHeart,
  Shirt,
  Gem,
  MailOpen,
  Music,
  Star,
  Disc3,
  Flame,
  CarFront,
  Gift,
  type LucideIcon,
} from "lucide-react";
import type { VendorCategorySeed } from "@/lib/constants/site-data";

const ICON_MAP: Record<VendorCategorySeed["icon"], LucideIcon> = {
  building: Building2,
  camera: Camera,
  sparkles: Sparkles,
  utensils: Utensils,
  flower: Flower2,
  palette: Palette,
  calendar: CalendarHeart,
  shirt: Shirt,
  gem: Gem,
  mail: MailOpen,
  music: Music,
  star: Star,
  disc: Disc3,
  flame: Flame,
  car: CarFront,
  gift: Gift,
};

export function CategoryIcon({
  icon,
  className = "h-5 w-5",
}: {
  icon: VendorCategorySeed["icon"];
  className?: string;
}) {
  const Icon = ICON_MAP[icon];
  return <Icon className={className} strokeWidth={1.6} aria-hidden="true" />;
}
