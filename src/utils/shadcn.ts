import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

/**
 * Joins class names. Later Tailwind classes replace earlier ones that they
 * conflict with.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
