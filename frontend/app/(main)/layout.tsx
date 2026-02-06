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
                <header className="flex h-14 items-center gap-4 border-b border-border bg-card px-4 md:hidden">
                    <SidebarTrigger className="h-7 w-7 text-primary" />
                    <div className="flex items-center gap-2">
                        <span className="text-lg font-bold text-white">
                            Pay<span className="text-primary drop-shadow-[0_0_8px_rgba(0,229,255,0.5)]">dence</span>
                        </span>
                    </div>
                </header>

                {/* Main Content */}
                <main className="flex-1 overflow-y-auto bg-background bg-gradient-mesh p-8">
                    {children}
                </main>
            </SidebarInset>
        </SidebarProvider>
    );
}
