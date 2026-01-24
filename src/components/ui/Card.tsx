/**
 * @feature ui:card
 * @aiNote Reusable card component for content containers.
 */
import { type ReactNode } from 'react';

interface CardProps {
    children: ReactNode;
    className?: string;
}

export function Card({ children, className = '' }: CardProps) {
    return (
        <div className={`rounded-xl bg-white/10 p-6 shadow-lg backdrop-blur-sm ${className}`}>
            {children}
        </div>
    );
}

export function CardHeader({ children, className = '' }: CardProps) {
    return (
        <div className={`mb-4 ${className}`}>
            {children}
        </div>
    );
}

export function CardTitle({ children, className = '' }: CardProps) {
    return (
        <h3 className={`text-lg font-semibold text-white ${className}`}>
            {children}
        </h3>
    );
}

export function CardDescription({ children, className = '' }: CardProps) {
    return (
        <p className={`text-sm text-slate-400 ${className}`}>
            {children}
        </p>
    );
}

export function CardContent({ children, className = '' }: CardProps) {
    return (
        <div className={className}>
            {children}
        </div>
    );
}

export function CardFooter({ children, className = '' }: CardProps) {
    return (
        <div className={`mt-4 flex items-center justify-end gap-2 ${className}`}>
            {children}
        </div>
    );
}
