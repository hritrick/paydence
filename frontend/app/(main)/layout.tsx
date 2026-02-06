import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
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
            <AppSidebar user={user} />
            <SidebarInset>
                {/* Mobile-Only Header - Hidden on Desktop */}
                <header className="flex h-14 items-center gap-4 border-b bg-white px-4 md:hidden dark:bg-gray-950">
                    <SidebarTrigger className="h-7 w-7" />
                    <div className="flex items-center gap-2">
                        <span className="text-lg font-bold text-black dark:text-white">
                            Pay<span className="text-cyan-500">dence</span>
                        </span>
                    </div>
                </header>

                {/* Main Content */}
                <main className="flex-1 overflow-y-auto bg-gray-50 p-8 dark:bg-gray-900">
                    {children}
                </main>
            </SidebarInset>
        </SidebarProvider>
    );
}
