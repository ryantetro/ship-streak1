"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { Flame } from "lucide-react";

export default function SetupPage() {
    const router = useRouter();
    const [twitterHandle, setTwitterHandle] = useState("");
    const [displayName, setDisplayName] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [userId, setUserId] = useState<string | null>(null);

    useEffect(() => {
        // Get current user
        supabase.auth.getUser().then(({ data }) => {
            if (!data.user) {
                router.push("/login");
            } else {
                setUserId(data.user.id);
                // Pre-fill email as display name
                setDisplayName(data.user.email?.split("@")[0] || "");
            }
        });
    }, [router]);

    const handleSetup = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!userId) return;

        setLoading(true);
        setError("");

        try {
            // Create profile
            const { error: profileError } = await supabase.from("profiles").insert({
                id: userId,
                twitter_handle: twitterHandle || null,
                display_name: displayName,
                streak_count: 0,
                best_streak: 0,
                freeze_credits: 0,
                twitter_linked: false,
            });

            if (profileError) throw profileError;

            // Redirect to dashboard
            router.push("/");
        } catch (err: any) {
            setError(err.message || "Failed to create profile");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#09090b]">
            <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 via-transparent to-purple-500/10" />

            <div className="relative z-10 w-full max-w-md px-4">
                <div className="bg-zinc-900/50 backdrop-blur-sm border border-zinc-800 rounded-2xl p-8 shadow-2xl">
                    {/* Logo */}
                    <div className="flex justify-center mb-6">
                        <Flame className="w-16 h-16 text-orange-500" />
                    </div>

                    <h1 className="text-3xl font-bold text-white text-center mb-2">
                        Set Up Your Profile
                    </h1>
                    <p className="text-gray-400 text-center mb-8">
                        Tell us a bit about yourself
                    </p>

                    {error && (
                        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/50 rounded-lg text-red-400 text-sm">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSetup} className="space-y-4">
                        <div>
                            <label htmlFor="displayName" className="block text-sm font-medium text-gray-300 mb-2">
                                Display Name <span className="text-red-500">*</span>
                            </label>
                            <input
                                id="displayName"
                                type="text"
                                value={displayName}
                                onChange={(e) => setDisplayName(e.target.value)}
                                required
                                className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                placeholder="John Doe"
                            />
                        </div>

                        <div>
                            <label htmlFor="twitterHandle" className="block text-sm font-medium text-gray-300 mb-2">
                                Twitter/X Handle <span className="text-gray-500">(optional)</span>
                            </label>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">@</span>
                                <input
                                    id="twitterHandle"
                                    type="text"
                                    value={twitterHandle}
                                    onChange={(e) => setTwitterHandle(e.target.value.replace("@", ""))}
                                    className="w-full pl-8 pr-4 py-3 bg-zinc-800 border border-zinc-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                    placeholder="yourusername"
                                />
                            </div>
                            <p className="mt-1 text-xs text-gray-500">
                                We'll check your tweets for #buildinpublic posts
                            </p>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 rounded-lg transition-all duration-200 hover:scale-105 shadow-lg shadow-orange-500/50 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                        >
                            {loading ? "Setting up..." : "Complete Setup"}
                        </button>
                    </form>

                    <div className="mt-6 p-4 bg-blue-500/10 border border-blue-500/50 rounded-lg">
                        <p className="text-blue-400 text-sm">
                            💡 <strong>Tip:</strong> You can link your Twitter account later for automatic sync!
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
