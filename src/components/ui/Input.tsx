/**
 * @feature ui:input
 * @aiNote Reusable input component.
 */
import { forwardRef, type InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
    ({ className = '', label, error, id, ...props }, ref) => {
        return (
            <div className="w-full">
                {label && (
                    <label
                        htmlFor={id}
                        className="block text-sm font-medium text-slate-200 mb-1"
                    >
                        {label}
                    </label>
                )}
                <input
                    ref={ref}
                    id={id}
                    className={`
            block w-full rounded-lg border bg-white/5 px-4 py-3 text-white 
            placeholder-slate-400 transition-colors
            focus:outline-none focus:ring-2 focus:ring-purple-500/50
            ${error ? 'border-red-500' : 'border-white/10 focus:border-purple-500'}
            ${className}
          `}
                    {...props}
                />
                {error && (
                    <p className="mt-1 text-xs text-red-400">{error}</p>
                )}
            </div>
        );
    }
);

Input.displayName = 'Input';
