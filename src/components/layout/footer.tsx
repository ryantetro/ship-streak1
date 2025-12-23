import { siteConfig } from "@/config/site";

/**
 * Site footer component
 */
export function Footer() {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="w-full border-t border-gray-200 bg-gray-50">
            <div className="container mx-auto px-4 py-8">
                <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                    <div>
                        <h3 className="mb-4 text-lg font-semibold text-gray-900">
                            {siteConfig.name}
                        </h3>
                        <p className="text-sm text-gray-600">{siteConfig.description}</p>
                    </div>
                    <div>
                        <h4 className="mb-4 text-sm font-semibold text-gray-900">Links</h4>
                        <ul className="space-y-2 text-sm text-gray-600">
                            <li>
                                <a
                                    href={siteConfig.links.github}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="hover:text-gray-900"
                                >
                                    GitHub
                                </a>
                            </li>
                            <li>
                                <a
                                    href={siteConfig.links.twitter}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="hover:text-gray-900"
                                >
                                    Twitter
                                </a>
                            </li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="mb-4 text-sm font-semibold text-gray-900">Contact</h4>
                        <p className="text-sm text-gray-600">{siteConfig.author.email}</p>
                    </div>
                </div>
                <div className="mt-8 border-t border-gray-200 pt-8 text-center text-sm text-gray-600">
                    © {currentYear} {siteConfig.name}. All rights reserved.
                </div>
            </div>
        </footer>
    );
}
