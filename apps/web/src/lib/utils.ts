import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

/** Tailwind のクラスをつなぎ、ぶつかるものは後ろを残す（shadcn/ui の部品が使う） */
export function cn(...inputs: Array<ClassValue>): string {
  return twMerge(clsx(inputs))
}
