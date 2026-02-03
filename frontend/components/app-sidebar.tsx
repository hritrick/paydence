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

export function AppSidebar() {
    const pathname = usePathname();
    const { setOpen } = useSidebar();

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
                            <span className="text-black dark:text-white">Pay</span>
                            <span className="text-cyan-500">dence</span>
                        </span>
                    </div>
                </div>
            </SidebarHeader>

            {/* Navigation Content */}
            <SidebarContent>
                <SidebarGroup>
                    <SidebarGroupLabel className="group-data-[collapsible=icon]:hidden">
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
                                            className={isActive ? "bg-brand-teal/10 text-brand-teal" : ""}
                                        >
                                            <Link href={item.href}>
                                                <Icon className="h-7 w-7" />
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
                {/* User Info */}
                <div className="p-4 group-data-[collapsible=icon]:hidden">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-navy text-white">
                            <span className="text-sm font-medium">AD</span>
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                                Admin User
                            </p>
                            <p className="text-xs text-gray-500 truncate">admin@paydence.ai</p>
                        </div>
                    </div>
                </div>

                {/* Collapsed user icon */}
                <div className="hidden p-2 group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-navy text-white">
                        <span className="text-sm font-medium">AD</span>
                    </div>
                </div>

            </SidebarFooter>
        </Sidebar>
    );
}
