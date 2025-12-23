"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";

interface StreakLog {
    check_date: string;
    tweet_id: string;
}

export function StreakCalendar({ userId }: { userId: string }) {
    const [logs, setLogs] = useState<StreakLog[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchLogs();
    }, [userId]);

    const fetchLogs = async () => {
        try {
            const { data, error } = await supabase
                .from("streak_logs")
                .select("check_date, tweet_id")
                .eq("user_id", userId)
                .order("check_date", { ascending: false });

            if (error) throw error;
            setLogs(data || []);
        } catch (error) {
            console.error("Error fetching logs:", error);
        } finally {
            setLoading(false);
        }
    };

    // Generate last 12 weeks of dates
    const generateCalendarData = () => {
        const weeks: Date[][] = [];
        const today = new Date();
        const startDate = new Date(today);
        startDate.setDate(today.getDate() - 83); // ~12 weeks

        // Create a set of shipped dates for quick lookup
        const shippedDates = new Set(
            logs.map((log) => new Date(log.check_date).toDateString())
        );

        let currentWeek: Date[] = [];
        let currentDate = new Date(startDate);

        // Start from the first Sunday
        while (currentDate.getDay() !== 0) {
            currentDate.setDate(currentDate.getDate() - 1);
        }

        for (let i = 0; i < 84; i++) {
            currentWeek.push(new Date(currentDate));

            if (currentWeek.length === 7) {
                weeks.push(currentWeek);
                currentWeek = [];
            }

            currentDate.setDate(currentDate.getDate() + 1);
        }

        if (currentWeek.length > 0) {
            weeks.push(currentWeek);
        }

        return { weeks, shippedDates };
    };

    const { weeks, shippedDates } = generateCalendarData();

    const getDayColor = (date: Date) => {
        const isToday = date.toDateString() === new Date().toDateString();
        const isFuture = date > new Date();
        const hasShipped = shippedDates.has(date.toDateString());

        if (isFuture) return "bg-zinc-900"; // Future days
        if (isToday && hasShipped) return "bg-orange-500 ring-2 ring-orange-400"; // Today + shipped
        if (isToday) return "bg-zinc-700 ring-2 ring-zinc-500"; // Today, not shipped
        if (hasShipped) return "bg-orange-500"; // Shipped
        return "bg-zinc-800"; // Missed
    };

    const getDayTooltip = (date: Date) => {
        const isToday = date.toDateString() === new Date().toDateString();
        const hasShipped = shippedDates.has(date.toDateString());
        const dateStr = date.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
        });

        if (isToday && hasShipped) return `${dateStr} - Shipped today! 🔥`;
        if (isToday) return `${dateStr} - Today (not shipped yet)`;
        if (hasShipped) return `${dateStr} - Shipped ✅`;
        return `${dateStr} - No ship`;
    };

    if (loading) {
        return (
            <div className="w-full p-6 bg-zinc-900/50 backdrop-blur-sm border border-zinc-800 rounded-2xl">
                <div className="animate-pulse">
                    <div className="h-4 bg-zinc-800 rounded w-32 mb-4"></div>
                    <div className="h-32 bg-zinc-800 rounded"></div>
                </div>
            </div>
        );
    }

    const monthLabels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const currentMonth = new Date().getMonth();

    return (
        <div className="w-full p-6 bg-zinc-900/50 backdrop-blur-sm border border-zinc-800 rounded-2xl">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-white">Shipping History</h3>
                <div className="flex items-center gap-2 text-xs text-gray-400">
                    <span>Less</span>
                    <div className="flex gap-1">
                        <div className="w-3 h-3 bg-zinc-800 rounded-sm"></div>
                        <div className="w-3 h-3 bg-orange-500/30 rounded-sm"></div>
                        <div className="w-3 h-3 bg-orange-500/60 rounded-sm"></div>
                        <div className="w-3 h-3 bg-orange-500 rounded-sm"></div>
                    </div>
                    <span>More</span>
                </div>
            </div>

            {/* Calendar Grid */}
            <div className="overflow-x-auto">
                <div className="inline-flex gap-1">
                    {/* Day labels */}
                    <div className="flex flex-col gap-1 mr-2 text-xs text-gray-500">
                        <div className="h-3"></div>
                        <div className="h-3">Mon</div>
                        <div className="h-3"></div>
                        <div className="h-3">Wed</div>
                        <div className="h-3"></div>
                        <div className="h-3">Fri</div>
                        <div className="h-3"></div>
                    </div>

                    {/* Weeks */}
                    {weeks.map((week, weekIndex) => (
                        <div key={weekIndex} className="flex flex-col gap-1">
                            {week.map((date, dayIndex) => (
                                <div
                                    key={dayIndex}
                                    className={`w-3 h-3 rounded-sm transition-all duration-200 hover:ring-2 hover:ring-orange-400 cursor-pointer ${getDayColor(
                                        date
                                    )}`}
                                    title={getDayTooltip(date)}
                                ></div>
                            ))}
                        </div>
                    ))}
                </div>
            </div>

            {/* Stats */}
            <div className="mt-4 pt-4 border-t border-zinc-800 grid grid-cols-3 gap-4 text-center">
                <div>
                    <div className="text-2xl font-bold text-orange-500">{logs.length}</div>
                    <div className="text-xs text-gray-500">Total Ships</div>
                </div>
                <div>
                    <div className="text-2xl font-bold text-orange-500">
                        {logs.filter((log) => {
                            const logDate = new Date(log.check_date);
                            const thirtyDaysAgo = new Date();
                            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
                            return logDate >= thirtyDaysAgo;
                        }).length}
                    </div>
                    <div className="text-xs text-gray-500">Last 30 Days</div>
                </div>
                <div>
                    <div className="text-2xl font-bold text-orange-500">
                        {logs.filter((log) => {
                            const logDate = new Date(log.check_date);
                            const sevenDaysAgo = new Date();
                            sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
                            return logDate >= sevenDaysAgo;
                        }).length}
                    </div>
                    <div className="text-xs text-gray-500">Last 7 Days</div>
                </div>
            </div>
        </div>
    );
}
