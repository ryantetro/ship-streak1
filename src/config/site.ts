/**
 * Site-wide configuration
 */

export const siteConfig = {
    name: "Ship Streak",
    description: "A professional Next.js application",
    url: "https://ship-streak.com",
    links: {
        github: "https://github.com/yourusername/ship-streak",
        twitter: "https://twitter.com/yourusername",
    },
    author: {
        name: "Your Name",
        email: "your.email@example.com",
    },
} as const;

export type SiteConfig = typeof siteConfig;
