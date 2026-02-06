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
            collapsible="icon"
            onMouseEnter={() => setOpen(true)}
            onMouseLeave={() => setOpen(false)}
        >
            {/* Logo Header */}
            <SidebarHeader className="p-4 group-data-[collapsible=icon]:p-2">
                <div className="flex items-center gap-2 group-data-[collapsible=icon]:justify-center">
                    <Image
                        src="/logo.png"
                        alt="Paydence"
                        width={32}
                        height={32}
                        className="h-7 w-7 shrink-0 group-data-[collapsible=icon]:h-7 group-data-[collapsible=icon]:w-7"
                    />
                    <div className="flex flex-col opacity-100 transition-opacity duration-200 group-data-[collapsible=icon]:hidden">
                        <span className="text-xl font-bold leading-none tracking-tight">
                            <span className="text-white">Pay</span>
                            <span className="text-primary drop-shadow-[0_0_8px_rgba(0,229,255,0.5)]">dence</span>
                        </span>
                    </div>
                </div>
            </SidebarHeader>

            {/* Navigation Content */}
            <SidebarContent>
                <SidebarGroup>
                    <SidebarGroupLabel className="group-data-[collapsible=icon]:hidden text-gray-400">
                        Navigation
                    </SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            {navigationItems.map((item) => {
                                const isActive = pathname === item.href;
                                const Icon = item.icon;

                                return (
                                    <SidebarMenuItem key={item.name}>
                                        <SidebarMenuButton
                                            asChild
                                            isActive={isActive}
                                            tooltip={item.name}
                                            className={`transition-all duration-300 ${isActive
                                                ? "bg-primary/20 text-primary shadow-[0_0_15px_rgba(0,229,255,0.3)] border-l-2 border-primary"
                                                : "text-muted-foreground hover:text-white hover:bg-white/5"
                                                }`}
                                        >
                                            <Link href={item.href}>
                                                <Icon className={`h-5 w-5 ${isActive ? "text-primary drop-shadow-[0_0_5px_rgba(0,229,255,0.8)]" : ""}`} />
                                                <span>{item.name}</span>
                                            </Link>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                );
                            })}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>

            {/* Footer with Toggle and User Info */}
            <SidebarFooter className="border-t">
                {user ? (
                    <>
                        {/* User Info - Expanded */}
                        <div className="p-4 group-data-[collapsible=icon]:hidden">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-navy text-white">
                                    <span className="text-sm font-medium">{userInitials}</span>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                                        {userName}
                                    </p>
                                    <p className="text-xs text-gray-500 truncate">{userEmail}</p>
                                </div>
                            </div>
                        </div>

                        {/* User Icon - Collapsed */}
                        <div className="hidden p-2 group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center">
                            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-navy text-white">
                                <span className="text-sm font-medium">{userInitials}</span>
                            </div>
                        </div>
                    </>
                ) : (
                    // Skeleton loader if user is null
                    <div className="p-4 group-data-[collapsible=icon]:hidden">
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
