import {
  Apple, Award, Baby, BookOpen, BookOpenCheck, Briefcase, Compass, Droplets, Egg, Eye, FileText, Fish, Footprints, Globe,
  GraduationCap, HandCoins, HandHeart, Handshake, Heart, HeartPulse, Home, Leaf, LifeBuoy, Lightbulb, Megaphone,
  MessageSquareText, Package, PersonStanding, PhoneCall, Scale, School, ShieldCheck, Sparkles, Sprout, Star, Stethoscope,
  Store, Sun, Target, Tent, Tractor, TrendingUp, UserRound, Users, UsersRound, Utensils, Wrench,
  type LucideIcon,
} from 'lucide-react'

/** Icons the admin can pick from. Content stores the name; pages render the component. */
export const icons: Record<string, LucideIcon> = {
  Apple, Award, Baby, BookOpen, BookOpenCheck, Briefcase, Compass, Droplets, Egg, Eye, FileText, Fish, Footprints, Globe,
  GraduationCap, HandCoins, HandHeart, Handshake, Heart, HeartPulse, Home, Leaf, LifeBuoy, Lightbulb, Megaphone,
  MessageSquareText, Package, PersonStanding, PhoneCall, Scale, School, ShieldCheck, Sparkles, Sprout, Star, Stethoscope,
  Store, Sun, Target, Tent, Tractor, TrendingUp, UserRound, Users, UsersRound, Utensils, Wrench,
}

export const icon = (name: string): LucideIcon => icons[name] ?? Star
