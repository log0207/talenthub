"use client";

import { useState } from "react";
import { Bell, Search } from "lucide-react";
import { SignOutButton } from "@/components/SignOutButton";

interface DashboardHeaderProps {
    userName: string;
    userRole: string;
}

export function DashboardHeader({ userName, userRole }: DashboardHeaderProps) {
    const [showNotifications, setShowNotifications] = useState(false);
    return (
        <header className="h-20 bg-white/50 backdrop-blur-xl border-b border-slate-200/50 sticky top-0 z-30 px-8 flex items-center justify-between">
            {/* Search */}
            <div className="hidden md:flex items-center gap-3 px-4 py-2 rounded-xl bg-slate-100/50 border border-slate-200 text-slate-500 w-96 focus-within:bg-white focus-within:border-indigo-200 focus-within:ring-4 focus-within:ring-indigo-500/10 transition-all">
                <Search className="w-5 h-5" />
                <input
                    type="text"
                    placeholder="Search..."
                    className="bg-transparent border-none outline-none text-sm w-full placeholder:text-slate-400"
                />
            </div>

            <div className="flex items-center gap-6 ml-auto">
                {/* Notifications */}
                <div className="relative">
                    <button
                        onClick={() => setShowNotifications(!showNotifications)}
                        className="relative p-2 rounded-full hover:bg-slate-100 text-slate-500 transition-colors"
                    >
                        <Bell className="w-5 h-5" />
                        <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 border-2 border-white"></span>
                    </button>

                    {showNotifications && (
                        <>
                            <div className="fixed inset-0 z-40" onClick={() => setShowNotifications(false)} />
                            <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50 transform origin-top-right transition-all animate-in fade-in zoom-in-95 duration-200">
                                <div className="px-4 py-3 border-b border-slate-100 flex justify-between items-center">
                                    <h3 className="font-semibold text-slate-900">Notifications</h3>
                                    <button className="text-xs text-indigo-600 font-medium hover:text-indigo-700">Mark all read</button>
                                </div>
                                <div className="max-h-[400px] overflow-y-auto">
                                    {/* Mock Notification Items */}
                                    <div className="p-4 hover:bg-slate-50 transition-colors cursor-pointer border-b border-slate-50">
                                        <div className="flex gap-3">
                                            <div className="h-8 w-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center flex-shrink-0">
                                                <Bell className="w-4 h-4" />
                                            </div>
                                            <div>
                                                <p className="text-sm text-slate-800 font-medium">New Feature Available</p>
                                                <p className="text-xs text-slate-500 mt-1">Check out the new analytics dashboard!</p>
                                                <p className="text-[10px] text-slate-400 mt-1">2 mins ago</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="p-4 hover:bg-slate-50 transition-colors cursor-pointer">
                                        <div className="flex gap-3">
                                            <div className="h-8 w-8 rounded-full bg-green-100 text-green-600 flex items-center justify-center flex-shrink-0">
                                                <span className="font-bold text-xs">SP</span>
                                            </div>
                                            <div>
                                                <p className="text-sm text-slate-800 font-medium">Welcome to TalentHub</p>
                                                <p className="text-xs text-slate-500 mt-1">Complete your profile to get started.</p>
                                                <p className="text-[10px] text-slate-400 mt-1">1 hour ago</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="px-4 py-2 border-t border-slate-100 bg-slate-50/50">
                                    <button className="text-xs text-center w-full text-slate-500 hover:text-slate-800 font-medium">View all notifications</button>
                                </div>
                            </div>
                        </>
                    )}
                </div>

                <div className="h-8 w-px bg-slate-200" />

                {/* Profile */}
                <div className="flex items-center gap-3">
                    <div className="text-right hidden sm:block">
                        <p className="text-sm font-semibold text-slate-900 leading-none">{userName}</p>
                        <p className="text-xs text-slate-500 capitalize mt-1">{userRole?.replace('_', ' ')}</p>
                    </div>
                    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center font-semibold shadow-lg shadow-indigo-500/20 ring-2 ring-white">
                        {userName?.[0]?.toUpperCase()}
                    </div>
                    <div className="hidden sm:block">
                        <SignOutButton />
                    </div>
                </div>
            </div>
        </header>
    );
}
