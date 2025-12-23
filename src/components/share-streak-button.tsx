"use client";

export function ShareStreakButton({ streakCount }: { streakCount: number }) {
    const tweetText = encodeURIComponent(
        `Day ${streakCount} of building in public! 🚀\n\nMy flame is still burning at ShipStreak. Who else is shipping today? #buildinpublic #ShipStreak`
    );

    const shareUrl = `https://twitter.com/intent/tweet?text=${tweetText}&url=${encodeURIComponent(process.env.NEXT_PUBLIC_APP_URL || "https://shipstreak.app")}`;

    return (
        <a
            href={shareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-3 bg-[#1DA1F2] hover:bg-[#1a8cd8] text-white font-bold py-4 px-8 rounded-full transition-all duration-200 hover:scale-105"
        >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
            </svg>
            Share My Day {streakCount}
        </a>
    );
}
