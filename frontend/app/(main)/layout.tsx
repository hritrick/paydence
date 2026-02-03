import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";

export default function MainLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <SidebarProvider defaultOpen={false}>
            <AppSidebar />
            <SidebarInset>
                {/* Main Content - Sidebar expands on hover */}
                <main className="flex-1 overflow-y-auto bg-gray-50 p-8 dark:bg-gray-900">
                    {children}
                </main>
            </SidebarInset>
        </SidebarProvider>
    );
}
