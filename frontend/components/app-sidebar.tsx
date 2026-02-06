"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
    LayoutGrid, // Changed from LayoutDashboard
    Users,
    BarChart3, // Changed from TrendingUp
    Settings,
} from "lucide-react";
import type { User } from "@supabase/supabase-js";

import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";

const navigationItems = [
    {
        name: "Dashboard",
        href: "/dashboard",
        icon: LayoutGrid, // Updated icon
    },
    {
        name: "Customers",
        href: "/customers",
        icon: Users,
    },
    {
        name: "Analytics",
        href: "/analytics",
        icon: BarChart3, // Updated icon
    },
    {
        name: "Settings",
        href: "/settings",
        icon: Settings,
    },
];

interface AppSidebarProps {
    user: User | null;
    onItemClick?: () => void;
}

export function AppSidebar({ user, onItemClick }: AppSidebarProps) {
    const pathname = usePathname();
    const { setOpen } = useSidebar();

    // Generate user initials from full name
    const getInitials = (fullName: string | undefined) => {
        if (!fullName) return "U";
        return fullName
            .split(" ")
            .map((n) => n[0])
            .join("")
            .toUpperCase()
            .substring(0, 2);
    };

    const userName = user?.user_metadata?.full_name || "User";
    const userEmail = user?.email || "";
    const userInitials = getInitials(user?.user_metadata?.full_name);

    return (
        <Sidebar
            collapsible="none"
            className="bg-white border-r border-gray-100 h-screen"
        >
            {/* Logo Header - Hidden on mobile, shown on desktop */}
            <SidebarHeader className="p-4 hidden lg:block">
                <div className="flex items-center gap-2">
                    <Image
                        src="/logo.png"
                        alt="Paydence"
                        width={32}
                        height={32}
                        className="h-7 w-7 shrink-0"
                    />
                    <div className="flex flex-col opacity-100 transition-opacity duration-200">
                        <span className="text-2xl font-bold leading-none tracking-tight font-sans">
                            <span className="text-brand-navy">Pay</span>
                            <span className="text-brand-teal">dence</span>
                        </span>
                    </div>
                </div>
            </SidebarHeader>

            {/* Navigation Content */}
            <SidebarContent className="flex-1">
                <SidebarGroup>
                    <SidebarGroupContent>
                        <SidebarMenu className="gap-1">
                            {navigationItems.map((item) => {
                                const isActive = pathname === item.href;
                                const Icon = item.icon;

                                return (
                                    <SidebarMenuItem key={item.name}>
                                        <SidebarMenuButton
                                            asChild
                                            isActive={isActive}
                                            tooltip={item.name}
                                            onClick={onItemClick}
                                            className={`h-14 transition-all duration-200 group relative hover:bg-transparent ${isActive
                                                ? "bg-transparent"
                                                : "bg-transparent"
                                                }`}
                                        >
                                            <Link href={item.href} className="flex items-center gap-3 px-4 py-3">
                                                {/* Active Indicator - Left Border */}
                                                {isActive && (
                                                    <div className="absolute left-0 h-full w-1.5 rounded-r-full bg-[#00BFA5]" />
                                                )}

                                                <Icon className={`h-5 w-5 ${isActive
                                                    ? "text-[#00BFA5]"
                                                    : "text-[#A3AED0] group-hover:text-[#00BFA5]"
                                                    }`} />
                                                <span className={`text-sm ${isActive
                                                    ? "text-[#2B3674] font-bold"
                                                    : "text-[#A3AED0] font-medium group-hover:text-[#2B3674]"
                                                    }`}>
                                                    {item.name}
                                                </span>
                                            </Link>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                );
                            })}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>

            {/* Footer with User Info - Pushed to bottom */}
            <SidebarFooter className="mt-auto border-t border-gray-100">
                {user ? (
                    <>
                        {/* User Info */}
                        <div className="p-2">
                            <div className="flex items-center gap-2">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-light-blue text-brand-indigo font-bold">
                                    <span className="text-sm">{userInitials}</span>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-bold text-[#2B3674] truncate">
                                        {userName}
                                    </p>
                                    <p className="text-xs text-[#A3AED0] truncate">{userEmail}</p>
                                </div>
                            </div>
                        </div>
                    </>
                ) : (
                    // Skeleton loader if user is null
                    <div className="p-4">
                        <div className="flex items-center gap-3">
                            <Skeleton className="h-10 w-10 rounded-full" />
                            <div className="flex-1 space-y-2">
                                <Skeleton className="h-4 w-24" />
                                <Skeleton className="h-3 w-32" />
                            </div>
                        </div>
                    </div>
                )}
            </SidebarFooter>
        </Sidebar>
    );
}
