"use client";

import { useEffect, useState } from "react";
import type { Database } from "@/types/database";

type Profile = Database["public"]["Tables"]["profiles"]["Row"];

interface DangerZoneBannerProps {
    profile: Profile | null;
}

export function DangerZoneBanner({ profile }: DangerZoneBannerProps) {
    const [hoursRemaining, setHoursRemaining] = useState<number | null>(null);
    const [show, setShow] = useState(false);

    useEffect(() => {
        if (!profile || !profile.last_sync_at || profile.streak_count === 0) {
            setShow(false);
            return;
        }

        const calculateTimeRemaining = () => {
            const lastSync = new Date(profile.last_sync_at!);
            const now = new Date();
            const hoursSinceSync = (now.getTime() - lastSync.getTime()) / (1000 * 60 * 60);
            const remaining = Math.max(0, 24 - hoursSinceSync);

            setHoursRemaining(remaining);
            setShow(remaining < 4 && remaining > 0);
        };

        calculateTimeRemaining();
        const interval = setInterval(calculateTimeRemaining, 60000); // Update every minute

        return () => clearInterval(interval);
    }, [profile]);

    if (!show || hoursRemaining === null) return null;

    const handleSync = () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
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
        <div className="fixed top-0 left-0 right-0 z-50 bg-red-600 text-white py-3 px-4 text-center font-bold animate-pulse shadow-lg">
            <p className="text-sm md:text-base">
                ⚠️ DANGER ZONE: Your {profile?.streak_count}-day streak expires in{" "}
                {hoursRemaining.toFixed(1)} hours!
                <button
                    onClick={handleSync}
                    className="ml-4 underline hover:text-gray-200 font-bold"
                >
                    Sync Now to Save It
                </button>
                {" or "}
                <button
                    onClick={handleBuyFreeze}
                    className="underline hover:text-gray-200 font-bold"
                >
                    Protect it for $9
                </button>
            </p>
        </div>
    );
}
