"use client";

import { useState } from "react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { AppSidebar } from "@/components/app-sidebar";
import { Menu } from "lucide-react";
import Image from "next/image";
import type { User } from "@supabase/supabase-js";

interface MobileNavProps {
    user: User | null;
}

export function MobileNav({ user }: MobileNavProps) {
    const [open, setOpen] = useState(false);

    return (
        <div className="flex h-16 items-center justify-between border-b bg-white px-4 lg:hidden">
            <div className="flex items-center gap-2">
                <Image
                    src="/logo.png"
                    alt="Paydence"
                    width={32}
                    height={32}
                    className="h-8 w-8"
                />
                <span className="text-xl font-bold font-sans">
                    <span className="text-brand-navy">Pay</span>
                    <span className="text-brand-teal">dence</span>
                </span>
            </div>

            <Sheet open={open} onOpenChange={setOpen}>
                <SheetTrigger asChild>
                    <button className="p-2 rounded-md hover:bg-gray-100">
                        <Menu className="h-6 w-6 text-[#2B3674]" />
                    </button>
                </SheetTrigger>
                <SheetContent side="right" className="pt-10 w-48 border-l-0">
                    <AppSidebar user={user} onItemClick={() => setOpen(false)} />
                </SheetContent>
            </Sheet>
        </div>
    );
}
