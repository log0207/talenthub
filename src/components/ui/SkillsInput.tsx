'use client';

import { useState, useEffect, useRef } from 'react';
import { X, Plus, Hash } from 'lucide-react';

interface SkillsInputProps {
    name?: string;
    value?: string[];
    onChange?: (skills: string[]) => void;
    placeholder?: string;
    maxSkills?: number;
    className?: string;
}

export function SkillsInput({ 
    name = 'skills', 
    value = [], 
    onChange, 
    placeholder = 'Type a skill and press Enter',
    maxSkills = 15,
    className = ''
}: SkillsInputProps) {
    const [skills, setSkills] = useState<string[]>(value);
    const [inputValue, setInputValue] = useState('');
    const [focused, setFocused] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        setSkills(value);
    }, [value]);

    const addSkill = (skill: string) => {
        const trimmed = skill.trim().replace(/^#/, ''); // Remove leading # if present
        if (!trimmed) return;
        
        // Capitalize first letter of each word
        const formatted = trimmed.split(' ').map(word => 
            word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
        ).join(' ');

        if (skills.length >= maxSkills) {
            alert(`Maximum ${maxSkills} skills allowed`);
            return;
        }

        if (!skills.includes(formatted)) {
            const newSkills = [...skills, formatted];
            setSkills(newSkills);
            if (onChange) onChange(newSkills);
        }
        setInputValue('');
    };

    const removeSkill = (skill: string) => {
        const newSkills = skills.filter(s => s !== skill);
        setSkills(newSkills);
        if (onChange) onChange(newSkills);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault();
            addSkill(inputValue);
        } else if (e.key === 'Backspace' && !inputValue && skills.length > 0) {
            removeSkill(skills[skills.length - 1]);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        // Auto-suggest: remove commas and add skill immediately
        if (value.includes(',')) {
            const parts = value.split(',');
            parts.forEach(part => {
                if (part.trim()) addSkill(part);
            });
            setInputValue('');
        } else {
            setInputValue(value);
        }
    };

    const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
        e.preventDefault();
        const pasted = e.clipboardData.getData('text');
        const skillsToAdd = pasted.split(/[,;\n]/).map(s => s.trim()).filter(Boolean);
        skillsToAdd.forEach(skill => addSkill(skill));
    };

    return (
        <div className={`w-full ${className}`}>
            {/* Hidden input for form submission */}
            <input 
                type="hidden" 
                name={name} 
                value={skills.join(', ')} 
            />
            
            {/* Skills Input Container */}
            <div 
                className={`
                    relative rounded-xl border transition-all duration-200
                    ${focused 
                        ? 'border-violet-500 ring-2 ring-violet-500/20 bg-white' 
                        : 'border-slate-200 bg-slate-50 hover:border-slate-300'
                    }
                    min-h-[56px] p-2 flex flex-wrap gap-2 items-center cursor-text
                `}
                onClick={() => inputRef.current?.focus()}
            >
                {/* Skills Chips */}
                {skills.map((skill) => (
                    <span 
                        key={skill} 
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-violet-600 to-purple-600 text-white text-sm font-medium shadow-sm animate-in fade-in slide-in-from-bottom-1"
                    >
                        <Hash size={14} className="opacity-80" />
                        {skill}
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                removeSkill(skill);
                            }}
                            className="hover:bg-white/20 rounded-full p-0.5 transition-colors"
                            aria-label={`Remove ${skill}`}
                        >
                            <X size={12} />
                        </button>
                    </span>
                ))}

                {/* Input Field */}
                <input
                    ref={inputRef}
                    type="text"
                    value={inputValue}
                    onChange={handleInputChange}
                    onKeyDown={handleKeyDown}
                    onPaste={handlePaste}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setTimeout(() => setFocused(false), 200)}
                    placeholder={skills.length === 0 ? placeholder : ''}
                    className={`
                        flex-1 min-w-[120px] bg-transparent outline-none text-sm
                        ${skills.length === 0 ? 'text-slate-700' : 'text-slate-600'}
                        placeholder:text-slate-400
                    `}
                    disabled={skills.length >= maxSkills}
                />

                {/* Add Button (Desktop) */}
                {inputValue && (
                    <button
                        type="button"
                        onClick={() => addSkill(inputValue)}
                        className="hidden sm:flex items-center gap-1 px-2 py-1.5 rounded-md bg-violet-100 text-violet-700 text-xs font-medium hover:bg-violet-200 transition-colors"
                    >
                        <Plus size={14} />
                        Add
                    </button>
                )}
            </div>

            {/* Helper Text */}
            <div className="flex items-center justify-between mt-2">
                <p className="text-xs text-slate-500">
                    {skills.length}/{maxSkills} skills added
                </p>
                {skills.length > 0 && (
                    <button
                        type="button"
                        onClick={() => {
                            setSkills([]);
                            if (onChange) onChange([]);
                        }}
                        className="text-xs text-red-600 hover:text-red-700 font-medium"
                    >
                        Clear All
                    </button>
                )}
            </div>

            {/* Quick Suggestions */}
            {skills.length < maxSkills && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                    {['React', 'Node.js', 'TypeScript', 'Python', 'AWS', 'Docker'].map((suggestion) => (
                        <button
                            key={suggestion}
                            type="button"
                            onClick={() => addSkill(suggestion)}
                            className="text-xs px-2 py-1 rounded-full bg-slate-100 text-slate-600 hover:bg-violet-100 hover:text-violet-700 transition-colors"
                        >
                            + {suggestion}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}

export function SkillsDisplay({ skills, className = '' }: { skills: string[], className?: string }) {
    if (!skills || skills.length === 0) {
        return <span className="text-sm text-slate-400 italic">No skills listed</span>;
    }

    return (
        <div className={`flex flex-wrap gap-2 ${className}`}>
            {skills.map((skill) => (
                <span 
                    key={skill} 
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-gradient-to-r from-violet-600 to-purple-600 text-white text-sm font-medium shadow-sm hover:shadow-md transition-shadow"
                >
                    <Hash size={12} className="opacity-80" />
                    {skill}
                </span>
            ))}
        </div>
    );
}

export function SkillsDisplayMinimal({ skills, className = '' }: { skills: string[], className?: string }) {
    if (!skills || skills.length === 0) {
        return null;
    }

    return (
        <div className={`flex flex-wrap gap-1.5 ${className}`}>
            {skills.slice(0, 5).map((skill) => (
                <span 
                    key={skill} 
                    className="px-2 py-1 rounded-md bg-slate-100 text-slate-700 text-xs font-medium"
                >
                    {skill}
                </span>
            ))}
            {skills.length > 5 && (
                <span className="px-2 py-1 rounded-md bg-slate-100 text-slate-500 text-xs font-medium">
                    +{skills.length - 5}
                </span>
            )}
        </div>
    );
}

export function SkillsWithProgress({ skills, requiredSkills }: { skills: string[], requiredSkills: string[] }) {
    const matched = skills.filter(s => requiredSkills.includes(s));
    const missing = requiredSkills.filter(s => !skills.includes(s));
    const matchPercentage = Math.round((matched.length / requiredSkills.length) * 100);

    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-700">Match Score</span>
                <span className="text-sm font-bold text-violet-600">{matchPercentage}%</span>
            </div>
            
            {/* Progress Bar */}
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <div 
                    className="h-full bg-gradient-to-r from-violet-600 to-purple-600 rounded-full transition-all duration-500"
                    style={{ width: `${matchPercentage}%` }}
                />
            </div>

            {/* Matched Skills */}
            {matched.length > 0 && (
                <div className="space-y-1">
                    <p className="text-xs font-semibold text-green-700">Matched ({matched.length})</p>
                    <div className="flex flex-wrap gap-1.5">
                        {matched.map(skill => (
                            <span key={skill} className="px-2 py-1 rounded-md bg-green-100 text-green-800 text-xs font-medium">
                                ✓ {skill}
                            </span>
                        ))}
                    </div>
                </div>
            )}

            {/* Missing Skills */}
            {missing.length > 0 && (
                <div className="space-y-1">
                    <p className="text-xs font-semibold text-amber-700">Missing ({missing.length})</p>
                    <div className="flex flex-wrap gap-1.5">
                        {missing.map(skill => (
                            <span key={skill} className="px-2 py-1 rounded-md bg-amber-100 text-amber-800 text-xs font-medium">
                                {skill}
                            </span>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}