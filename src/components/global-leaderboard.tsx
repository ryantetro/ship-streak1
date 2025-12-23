"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import Image from "next/image";

interface LeaderboardEntry {
    id: string;
    twitter_handle: string;
    display_name: string | null;
    avatar_url: string | null;
    streak_count: number;
    best_streak: number;
    rank: number;
}

export function GlobalLeaderboard() {
    const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchLeaderboard = async () => {
            try {
                const { data, error } = await supabase.rpc("get_leaderboard", {
                    limit_count: 10,
                });

                if (error) throw error;
                setLeaderboard(data || []);
            } catch (error) {
                console.error("Error fetching leaderboard:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchLeaderboard();

        // Subscribe to real-time updates
        const channel = supabase
            .channel("leaderboard-changes")
            .on(
                "postgres_changes",
                {
                    event: "*",
                    schema: "public",
                    table: "profiles",
                },
                () => {
                    fetchLeaderboard();
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, []);

    if (loading) {
        return (
            <section className="bg-[#09090b] py-20">
                <div className="container mx-auto px-4">
                    <h2 className="text-4xl font-black text-white text-center mb-12">
                        Global Leaderboard
                    </h2>
                    <div className="text-center text-gray-500">Loading...</div>
                </div>
            </section>
        );
    }

    if (leaderboard.length === 0) {
        return (
            <section className="bg-[#09090b] py-20">
                <div className="container mx-auto px-4">
                    <h2 className="text-4xl font-black text-white text-center mb-12">
                        Global Leaderboard
                    </h2>
                    <div className="text-center text-gray-500">
                        No active streaks yet. Be the first!
                    </div>
                </div>
            </section>
        );
    }

    return (
        <section className="bg-[#09090b] py-20 border-t border-gray-800">
            <div className="container mx-auto px-4">
                <h2 className="text-4xl font-black text-white text-center mb-12">
                    🏆 Top Shippers
                </h2>

                <div className="max-w-4xl mx-auto">
                    <div className="bg-[#18181b] rounded-2xl overflow-hidden border border-gray-800">
                        <table className="w-full">
                            <thead className="bg-[#27272a]">
                                <tr>
                                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-400 uppercase tracking-wider">
                                        Rank
                                    </th>
                                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-400 uppercase tracking-wider">
                                        Builder
                                    </th>
                                    <th className="px-6 py-4 text-center text-sm font-bold text-gray-400 uppercase tracking-wider">
                                        Current Streak
                                    </th>
                                    <th className="px-6 py-4 text-center text-sm font-bold text-gray-400 uppercase tracking-wider">
                                        Best Streak
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-800">
                                {leaderboard.map((entry) => (
                                    <tr
                                        key={entry.id}
                                        className="hover:bg-[#27272a] transition-colors"
                                    >
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                {entry.rank <= 3 ? (
                                                    <span className="text-2xl">
                                                        {entry.rank === 1 ? "🥇" : entry.rank === 2 ? "🥈" : "🥉"}
                                                    </span>
                                                ) : (
                                                    <span className="text-lg font-bold text-gray-500">
                                                        #{entry.rank}
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center gap-3">
                                                {entry.avatar_url ? (
                                                    <Image
                                                        src={entry.avatar_url}
                                                        alt={entry.twitter_handle}
                                                        width={40}
                                                        height={40}
                                                        className="rounded-full"
                                                    />
                                                ) : (
                                                    <div className="w-10 h-10 rounded-full bg-orange-500 flex items-center justify-center text-white font-bold">
                                                        {entry.twitter_handle[0].toUpperCase()}
                                                    </div>
                                                )}
                                                <div>
                                                    <div className="font-semibold text-white">
                                                        {entry.display_name || entry.twitter_handle}
                                                    </div>
                                                    <div className="text-sm text-gray-500">
                                                        @{entry.twitter_handle}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-center">
                                            <div className="text-2xl font-bold text-orange-500">
                                                {entry.streak_count}
                                            </div>
                                            <div className="text-xs text-gray-500">days</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-center">
                                            <div className="text-xl font-semibold text-gray-400">
                                                {entry.best_streak}
                                            </div>
                                            <div className="text-xs text-gray-500">days</div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </section>
    );
}
