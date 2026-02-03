"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    LayoutDashboard,
    Users,
    TrendingUp,
    Settings
} from "lucide-react";

const navigationItems = [
    {
        name: "Dashboard",
        href: "/dashboard",
        icon: LayoutDashboard,
    },
    {
        name: "Customers",
        href: "/customers",
        icon: Users,
    },
    {
        name: "Analytics",
        href: "/analytics",
        icon: TrendingUp,
    },
    {
        name: "Settings",
        href: "/settings",
        icon: Settings,
    },
];

export function Sidebar() {
    const pathname = usePathname();

    return (
        <div className="fixed left-0 top-0 z-50 h-full w-64 border-r bg-white dark:bg-gray-950">
            {/* Logo Section */}
            <div className="flex items-center gap-3 border-b p-6">
                <Image
                    src="/logo.png"
                    alt="Paydence Logo"
                    width={48}
                    height={48}
                    className="h-12 w-12"
                />
                <div>
                    <h1 className="text-xl font-bold text-brand-navy dark:text-white">
                        Paydence
                    </h1>
                    <p className="text-xs text-gray-500">Debt Collection AI</p>
                </div>
            </div>

            {/* Navigation */}
            <nav className="space-y-1 p-4">
                {navigationItems.map((item) => {
                    const isActive = pathname === item.href;
                    const Icon = item.icon;

                    return (
                        <Link
                            key={item.name}
                            href={item.href}
                            className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${isActive
                                    ? "bg-brand-teal/10 text-brand-teal"
                                    : "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                                }`}
                        >
                            <Icon className="h-5 w-5" />
                            {item.name}
                        </Link>
                    );
                })}
            </nav>

            {/* Footer */}
            <div className="absolute bottom-0 left-0 right-0 border-t p-4">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-navy text-white">
                        <span className="text-sm font-medium">AD</span>
                    </div>
                    <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                            Admin User
                        </p>
                        <p className="text-xs text-gray-500">admin@paydence.ai</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
