"use client";

import { useState, useEffect } from "react";
import { FlameIcon } from "./flame-icon";
import { ShareStreakButton } from "./share-streak-button";
import type { Database } from "@/types/database";

type Profile = Database["public"]["Tables"]["profiles"]["Row"];

interface FlameDashboardProps {
    profile: Profile;
    onSync: () => Promise<void>;
}

export function FlameDashboard({ profile, onSync }: FlameDashboardProps) {
    const [isSyncing, setIsSyncing] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [flameState, setFlameState] = useState<"normal" | "warning" | "danger" | "dead">("normal");
    const [hoursRemaining, setHoursRemaining] = useState<number | null>(null);

    useEffect(() => {
        const calculateFlameState = () => {
            if (!profile.last_sync_at) {
                setFlameState("normal");
                setHoursRemaining(24);
                return;
            }

            const lastSync = new Date(profile.last_sync_at);
            const now = new Date();
            const hoursSinceSync = (now.getTime() - lastSync.getTime()) / (1000 * 60 * 60);
            const remaining = Math.max(0, 24 - hoursSinceSync);

            setHoursRemaining(remaining);

            if (remaining === 0) {
                setFlameState("dead");
            } else if (remaining < 4) {
                setFlameState("danger");
            } else if (remaining < 12) {
                setFlameState("warning");
            } else {
                setFlameState("normal");
            }
        };

        calculateFlameState();
        const interval = setInterval(calculateFlameState, 60000); // Update every minute

        return () => clearInterval(interval);
    }, [profile.last_sync_at]);

    const handleSync = async () => {
        setIsSyncing(true);
        try {
            await onSync();
            setShowSuccess(true);
            setTimeout(() => setShowSuccess(false), 5000);
        } catch (error) {
            console.error("Sync failed:", error);
        } finally {
            setIsSyncing(false);
        }
    };

    const handleBuyFreeze = async () => {
        try {
            const response = await fetch("/api/stripe/checkout", {
                method: "POST",
            });
            const { url } = await response.json();
            if (url) {
                window.location.href = url;
            }
        } catch (error) {
            console.error("Failed to create checkout session:", error);
        }
    };

    return (
        <section className="relative min-h-screen flex items-center justify-center bg-[#09090b] py-20">
            <div className="container mx-auto px-4">
                <div className="max-w-2xl mx-auto text-center">
                    {/* Flame */}
                    <div className="mb-8 flex justify-center">
                        <FlameIcon state={flameState} size={160} />
                    </div>

                    {/* Streak Count */}
                    <div className="mb-4">
                        <div className="text-7xl font-black text-white mb-2">
                            {profile.streak_count}
                        </div>
                        <div className="text-2xl text-gray-400 font-medium">
                            {profile.streak_count === 1 ? "Day Shipped" : "Days Shipped"}
                        </div>
                    </div>

                    {/* Best Streak */}
                    {profile.best_streak > profile.streak_count && (
                        <div className="mb-8 text-gray-500">
                            Personal Best: {profile.best_streak} days
                        </div>
                    )}

                    {/* Time Remaining */}
                    {hoursRemaining !== null && flameState !== "dead" && (
                        <div className="mb-8 text-lg text-gray-400">
                            {hoursRemaining < 1 ? (
                                <span className="text-red-500 font-bold">
                                    Less than 1 hour remaining!
                                </span>
                            ) : (
                                <>
                                    {hoursRemaining.toFixed(1)} hours until your streak dies
                                </>
                            )}
                        </div>
                    )}

                    {/* Freeze Credits */}
                    {profile.freeze_credits > 0 && (
                        <div className="mb-6 inline-flex items-center gap-2 bg-blue-500/20 text-blue-400 px-4 py-2 rounded-full text-sm font-medium">
                            ❄️ {profile.freeze_credits} Streak {profile.freeze_credits === 1 ? "Freeze" : "Freezes"} Available
                        </div>
                    )}

                    {/* Sync Button */}
                    <div className="mb-6">
                        <button
                            onClick={handleSync}
                            disabled={isSyncing}
                            className="bg-orange-500 hover:bg-orange-600 disabled:bg-gray-600 text-white font-bold text-xl px-16 py-6 rounded-full transition-all duration-200 hover:scale-105 shadow-lg shadow-orange-500/50 disabled:shadow-none"
                        >
                            {isSyncing ? "Syncing..." : "Sync My Progress"}
                        </button>
                    </div>

                    {/* Success Message */}
                    {showSuccess && (
                        <div className="mb-6">
                            <div className="bg-green-500/20 text-green-400 px-6 py-4 rounded-lg font-medium mb-4">
                                🎉 Streak updated! Keep shipping!
                            </div>
                            <ShareStreakButton streakCount={profile.streak_count} />
                        </div>
                    )}

                    {/* Buy Freeze */}
                    <div className="mt-8">
                        <button
                            onClick={handleBuyFreeze}
                            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8 py-3 rounded-full transition-all duration-200"
                        >
                            ❄️ Buy Streak Freeze ($9)
                        </button>
                        <p className="mt-2 text-sm text-gray-500">
                            Protect your streak if you miss a day
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
}
