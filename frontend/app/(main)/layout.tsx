import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { MobileNav } from "@/components/mobile-nav";
import { createClient } from "@/utils/supabase/server";

export default async function MainLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    // Fetch authenticated user server-side
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    return (
        <SidebarProvider defaultOpen={false}>
            <div className="flex min-h-screen w-full flex-col lg:flex-row bg-[#F4F7FE]">
                {/* Mobile Navigation - Visible only on small screens */}
                <MobileNav user={user} />

                {/* Desktop Sidebar - Hidden on mobile, fixed on desktop */}
                <div className="hidden lg:block lg:w-48 lg:shrink-0 lg:border-r lg:border-gray-200 lg:bg-white lg:h-screen lg:sticky lg:top-0">
                    <AppSidebar user={user} />
                </div>

                {/* Main Content Area */}
                <main className="flex-1 overflow-y-auto p-4 md:p-8">
                    {children}
                </main>
            </div>
        </SidebarProvider>
    );
}
