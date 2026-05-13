import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

import type { User } from '@/types';

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export function getConditionsFromUser(user: User | null | undefined): string[] {
  if (!user) return [];
  const conditions: string[] = [];
  if (user.is_celiaca)   conditions.push('Sin TACC');
  if (user.is_diabetica) conditions.push('Diabético');
  if (user.is_lactosa)   conditions.push('Sin Lactosa');
  return conditions;
}
