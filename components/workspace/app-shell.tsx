import { ViewTransition } from "react";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Separator } from "@/components/ui/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import { AppSidebar } from "./app-sidebar";

/**
 * Persistent workspace chrome. Rendered once by the protected layout so the
 * sidebar (and its repository list) never remounts between navigations.
 */
export function WorkspaceFrame({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider className='h-svh'>
      <AppSidebar />
      <SidebarInset className='min-h-0 overflow-hidden'>
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
}

/** Per-page header + content, animated in/out on navigation. */
export function AppShell({
  title,
  actions,
  children,
  contentClassName,
}: {
  title: React.ReactNode;
  actions?: React.ReactNode;
  children: React.ReactNode;
  contentClassName?: string;
}) {
  return (
    <>
      <header className='flex h-14 shrink-0 items-center gap-3 border-b px-4'>
        <SidebarTrigger className='-ml-1' />
        <Separator orientation='vertical' className='h-4!' />
        <div className='min-w-0 flex-1 truncate text-sm font-medium'>{title}</div>
        <div className='flex items-center gap-1.5'>
          {actions}
          <ThemeToggle />
        </div>
      </header>
      <ViewTransition enter='page-enter' exit='page-exit' default='none'>
        <div className={cn("min-h-0 flex-1 overflow-y-auto", contentClassName)}>
          {children}
        </div>
      </ViewTransition>
    </>
  );
}
