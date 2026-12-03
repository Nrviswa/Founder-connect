import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
}

export function calculateProfileCompletion(profile: {
  full_name?: string;
  headline?: string;
  designation?: string;
  company_name?: string;
  industry?: string;
  city?: string;
  bio?: string;
  building_what?: string;
  company_stage?: string;
  networking_intentions?: string[];
  linkedin_url?: string;
  email?: string;
}): number {
  const fields = [
    Boolean(profile.full_name?.trim()),
    Boolean(profile.headline?.trim()),
    Boolean(profile.designation?.trim()),
    Boolean(profile.company_name?.trim()),
    Boolean(profile.industry?.trim()),
    Boolean(profile.city?.trim()),
    Boolean(profile.bio?.trim()),
    Boolean(profile.building_what?.trim()),
    Boolean(profile.company_stage?.trim()),
    Boolean(profile.networking_intentions && profile.networking_intentions.length > 0),
    Boolean(profile.linkedin_url?.trim()),
    Boolean(profile.email?.trim()),
  ];
  const completed = fields.filter(Boolean).length;
  return Math.round((completed / fields.length) * 100);
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}
