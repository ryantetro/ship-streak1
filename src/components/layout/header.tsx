import Link from "next/link";
import { siteConfig } from "@/config/site";

/**
 * Site header/navigation component
 */
export function Header() {
    return (
        <header className="sticky top-0 z-50 w-full border-b border-gray-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60">
            <div className="container mx-auto flex h-16 items-center justify-between px-4">
                <div className="flex items-center gap-8">
                    <Link href="/" className="flex items-center space-x-2">
                        <span className="text-xl font-bold text-gray-900">
                            {siteConfig.name}
                        </span>
                    </Link>
                    <nav className="hidden md:flex gap-6">
                        <Link
                            href="/"
                            className="text-sm font-medium text-gray-600 transition-colors hover:text-gray-900"
                        >
                            Home
                        </Link>
                        <Link
                            href="/about"
                            className="text-sm font-medium text-gray-600 transition-colors hover:text-gray-900"
                        >
                            About
                        </Link>
                        <Link
                            href="/contact"
                            className="text-sm font-medium text-gray-600 transition-colors hover:text-gray-900"
                        >
                            Contact
                        </Link>
                    </nav>
                </div>
                <div className="flex items-center gap-4">
                    <Link
                        href="/login"
                        className="text-sm font-medium text-gray-600 transition-colors hover:text-gray-900"
                    >
                        Login
                    </Link>
                </div>
            </div>
        </header>
    );
}
