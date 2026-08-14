import {
  Utensils, Car, ShoppingBag, FileText, Film, Heart, BookOpen, MoreHorizontal,
  Briefcase, Laptop, Building2, TrendingUp
} from 'lucide-react'

export const CATEGORY_ICONS = {
  utensils: Utensils,
  car: Car,
  bag: ShoppingBag,
  file: FileText,
  film: Film,
  heart: Heart,
  book: BookOpen,
  dots: MoreHorizontal,
  briefcase: Briefcase,
  laptop: Laptop,
  building: Building2,
  trending: TrendingUp
}

export function getCategoryIcon(key) {
  return CATEGORY_ICONS[key] || MoreHorizontal
}
