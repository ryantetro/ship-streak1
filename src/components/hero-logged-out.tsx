"use client";

import { Flame } from "lucide-react";
import Link from "next/link";

export function HeroLoggedOut() {
    return (
        <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-[#09090b]">
            {/* Background gradient */}
            <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 via-transparent to-purple-500/10" />

            {/* Content */}
            <div className="relative z-10 container mx-auto px-4 text-center">
                <div className="mb-8 flex justify-center">
                    <Flame className="w-24 h-24 text-orange-500" />
                </div>

                <h1 className="mb-6 text-6xl md:text-7xl lg:text-8xl font-black text-white tracking-tight">
                    Stop Quitting.
                    <br />
                    <span className="bg-gradient-to-r from-orange-500 to-orange-600 bg-clip-text text-transparent">
                        Start Shipping.
                    </span>
                </h1>

                <p className="mb-12 text-xl md:text-2xl text-gray-400 max-w-2xl mx-auto font-medium">
                    Your #buildinpublic streak dies if you stop.
                    <br />
                    Keep the flame alive.
                </p>

                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <Link
                        href="/signup"
                        className="group relative inline-flex items-center justify-center gap-3 bg-orange-500 hover:bg-orange-600 text-white font-bold text-lg px-12 py-6 rounded-full transition-all duration-200 hover:scale-105 shadow-lg shadow-orange-500/50"
                    >
                        <Flame className="w-6 h-6" />
                        Get Started
                    </Link>

                    <Link
                        href="/login"
                        className="group relative inline-flex items-center justify-center gap-3 bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-lg px-12 py-6 rounded-full transition-all duration-200 hover:scale-105 border border-zinc-700"
                    >
                        Sign In
                    </Link>
                </div>

                {/* Stats preview */}
                <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-3xl mx-auto">
                    <div className="text-center">
                        <div className="text-4xl font-bold text-orange-500 mb-2">1,247</div>
                        <div className="text-gray-500 font-medium">Active Streaks</div>
                    </div>
                    <div className="text-center">
                        <div className="text-4xl font-bold text-orange-500 mb-2">89</div>
                        <div className="text-gray-500 font-medium">Days Longest</div>
                    </div>
                    <div className="text-center">
                        <div className="text-4xl font-bold text-orange-500 mb-2">12.4K</div>
                        <div className="text-gray-500 font-medium">Ships Logged</div>
                    </div>
                </div>
            </div>
        </section>
    );
}
