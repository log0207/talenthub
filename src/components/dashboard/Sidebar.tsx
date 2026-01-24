"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
    LayoutDashboard,
    Users,
    Briefcase,
    CreditCard,
    Shield,
    FileText,
    Video,
    MessageSquare,
    Building2,
    GitPullRequest,
    Award,
    CheckCircle,
    Zap,
    Menu,
    X,
} from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SignOutButton } from "@/components/SignOutButton";

interface SidebarProps {
    role: string;
}

export function Sidebar({ role }: SidebarProps) {
    const pathname = usePathname();
    const [isOpen, setIsOpen] = useState(false);

    const links = getLinks(role);

    return (
        <>
            {/* Mobile Trigger */}
            <div className="md:hidden fixed top-4 left-4 z-50">
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="p-2 rounded-lg bg-card shadow-md text-muted-foreground hover:text-primary transition-colors border border-border"
                >
                    {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
            </div>

            {/* Overlay */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setIsOpen(false)}
                        className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 md:hidden"
                    />
                )}
            </AnimatePresence>

            {/* Sidebar Container */}
            <aside
                className={cn(
                    "fixed top-0 left-0 h-full w-72 bg-card border-r border-border z-50 transition-transform duration-300 ease-in-out md:translate-x-0",
                    isOpen ? "translate-x-0" : "-translate-x-full"
                )}
            >
                <div className="flex flex-col h-full">
                    {/* Logo */}
                    <div className="h-20 flex items-center px-8 border-b border-border">
                        <Link href="/" className="flex items-center gap-2 group">
                            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold text-lg group-hover:scale-105 transition-transform shadow-sm">
                                T
                            </div>
                            <span className="text-xl font-bold text-foreground">TalentHub</span>
                        </Link>
                    </div>

                    {/* Navigation */}
                    <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-1">
                        {links.map((link) => {
                            const Icon = link.icon;
                            const isActive = pathname === link.href || pathname?.startsWith(link.href + "/");

                            return (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    onClick={() => setIsOpen(false)}
                                    className={cn(
                                        "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group relative overflow-hidden",
                                        isActive
                                            ? "text-primary bg-primary/10"
                                            : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                                    )}
                                >
                                    {isActive && (
                                        <motion.div
                                            layoutId="activeTab"
                                            className="absolute inset-0 bg-primary/10 rounded-xl -z-10"
                                            initial={false}
                                            transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                        />
                                    )}
                                    <Icon className={cn("w-5 h-5", isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground")} />
                                    {link.label}
                                </Link>
                            );
                        })}
                    </nav>

                    {/* Footer */}
                    <div className="p-4 border-t border-border">
                        <div className="md:hidden">
                            <SignOutButton />
                        </div>
                        <p className="text-xs text-center text-muted-foreground mt-4 md:mt-0">© 2026 TalentHub</p>
                    </div>
                </div>
            </aside>
        </>
    );
}

function getLinks(role: string) {
    switch (role) {
        case "admin":
        case "system":
            return [
                { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
                { href: "/dashboard/admin/users", label: "Users", icon: Users },
                { href: "/dashboard/admin/staff", label: "HR Staff", icon: Briefcase },
                { href: "/dashboard/admin/payments", label: "Payments", icon: CreditCard },
                { href: "/dashboard/admin/roles", label: "Roles", icon: Shield },
            ];
        case "candidate":
            return [
                { href: "/dashboard/seeker", label: "Dashboard", icon: LayoutDashboard },
                { href: "/dashboard/seeker/profile", label: "My Profile", icon: Users },
                { href: "/dashboard/seeker/jobs", label: "Find Jobs", icon: Briefcase },
                { href: "/dashboard/seeker/applications", label: "Applications", icon: FileText },
                { href: "/dashboard/seeker/interviews", label: "Interviews", icon: Video },
                { href: "/dashboard/messages", label: "Messages", icon: MessageSquare },
            ];
        case "recruiter":
            return [
                { href: "/dashboard/recruiter", label: "Dashboard", icon: LayoutDashboard },
                { href: "/dashboard/recruiter/jobs", label: "My Jobs", icon: Briefcase },
                { href: "/dashboard/recruiter/candidates", label: "Candidates", icon: Users },
                { href: "/dashboard/recruiter/requests", label: "Requests", icon: GitPullRequest },
                { href: "/dashboard/recruiter/placements", label: "Placements", icon: Award },
                { href: "/dashboard/messages", label: "Messages", icon: MessageSquare },
            ];
        case "hr_admin":
            return [
                { href: "/dashboard/hr", label: "Overview", icon: LayoutDashboard },
                { href: "/dashboard/hr/candidates", label: "Verification", icon: CheckCircle },
                { href: "/dashboard/hr/skill-matching", label: "Skill Matching", icon: Zap },
                { href: "/dashboard/hr/interviews", label: "Interviews", icon: Video },
                { href: "/dashboard/messages", label: "Messages", icon: MessageSquare },
            ];
        default:
            return [];
    }
}
