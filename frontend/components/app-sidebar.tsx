"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
    LayoutDashboard,
    Users,
    TrendingUp,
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

interface AppSidebarProps {
    user: User | null;
}

export function AppSidebar({ user }: AppSidebarProps) {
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
        >
            {/* Logo Header */}
            <SidebarHeader className="p-4">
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
                        <SidebarMenu className="gap-2 px-2">
                            {navigationItems.map((item) => {
                                const isActive = pathname === item.href;
                                const Icon = item.icon;

                                return (
                                    <SidebarMenuItem key={item.name}>
                                        <SidebarMenuButton
                                            asChild
                                            isActive={isActive}
                                            tooltip={item.name}
                                            className={`h-12 transition-all duration-200 group relative ${isActive
                                                ? "bg-transparent font-bold text-brand-navy"
                                                : "text-muted-foreground hover:text-brand-navy"
                                                }`}
                                        >
                                            <Link href={item.href} className="flex items-center gap-4 px-3">
                                                {/* Active Indicator Bar */}
                                                {isActive && (
                                                    <div className="absolute right-0 top-1/2 h-8 w-1 -translate-y-1/2 rounded-l-md bg-primary" />
                                                )}

                                                <Icon className={`h-6 w-6 ${isActive ? "text-primary" : "text-muted-foreground group-hover:text-primary"}`} />
                                                <span className="text-base">{item.name}</span>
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
            <SidebarFooter className="mt-auto">
                {user ? (
                    <>
                        {/* User Info */}
                        <div className="p-4">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-light-blue text-brand-indigo font-bold">
                                    <span className="text-sm">{userInitials}</span>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-bold text-brand-navy truncate">
                                        {userName}
                                    </p>
                                    <p className="text-xs text-muted-foreground truncate">{userEmail}</p>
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
