import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs))
}

export function getInitials(name: string | undefined | null) {
    if (!name) return '??';
    const split = name.trim().split(' ');
    if (split.length === 1) return split[0].slice(0, 2).toUpperCase();
    return (split[0][0] + split[split.length - 1][0]).toUpperCase();
}
