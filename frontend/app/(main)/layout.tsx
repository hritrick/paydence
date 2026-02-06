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
            <SidebarInset className="min-h-screen flex flex-col">
                {/* Mobile-Only Header - Hidden on Desktop */}
                <header className="flex h-14 items-center gap-4 border-b border-border bg-card px-4 md:hidden">
                    <SidebarTrigger className="h-7 w-7 text-brand-navy" />
                    <div className="flex items-center gap-2">
                        <span className="text-lg font-bold">
                            <span className="text-brand-navy">Pay</span><span className="text-brand-teal">dence</span>
                        </span>
                    </div>
                </header>

                {/* Main Content */}
                <main className="flex-1 overflow-y-auto bg-[#F4F7FE] p-4 md:p-8 min-h-screen">
                    {children}
                </main>
            </SidebarInset>
        </SidebarProvider>
    );
}
