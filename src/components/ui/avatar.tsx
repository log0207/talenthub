'use client';

import * as React from 'react';

// Simple Avatar Component without Radix dependency for portability
// If you want to use Radix: npm install @radix-ui/react-avatar

const Avatar = React.forwardRef<
    HTMLDivElement,
    React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
    <div
        ref={ref}
        className={`relative flex h-10 w-10 shrink-0 overflow-hidden rounded-full ${className || ''}`}
        {...props}
    />
));
Avatar.displayName = 'Avatar';

const AvatarImage = React.forwardRef<
    HTMLImageElement,
    React.ImgHTMLAttributes<HTMLImageElement>
>(({ className, ...props }, ref) => (
    <img
        ref={ref}
        className={`aspect-square h-full w-full object-cover ${className || ''}`}
        {...props}
    />
));
AvatarImage.displayName = 'AvatarImage';

const AvatarFallback = React.forwardRef<
    HTMLDivElement,
    React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
    <div
        ref={ref}
        className={`flex h-full w-full items-center justify-center rounded-full bg-slate-100 text-slate-500 font-medium ${className || ''}`}
        {...props}
    />
));
AvatarFallback.displayName = 'AvatarFallback';

export { Avatar, AvatarImage, AvatarFallback };
