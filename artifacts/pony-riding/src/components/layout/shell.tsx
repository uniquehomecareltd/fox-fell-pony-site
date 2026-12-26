import { Link, useLocation } from "wouter";
import { 
  LayoutDashboard, 
  Users, 
  Menu,
  Leaf,
  Trophy,
  Star,
  MapPin,
  Heart,
  Activity,
  BookOpen,
  BookMarked,
  Wheat,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";

const navItems = [
  { title: "Dashboard", url: "/", icon: LayoutDashboard },
  { title: "Ponies", url: "/ponies", icon: Leaf },
  { title: "Riders", url: "/riders", icon: Users },
  { title: "Activities", url: "/activities", icon: Activity },
  { title: "Feeding", url: "/feeding", icon: Wheat },
  { title: "Schooling", url: "/schooling", icon: BookOpen },
  { title: "Diary", url: "/diary", icon: BookMarked },
];

const disciplineItems = [
  { title: "Dressage", url: "/dressage", icon: Trophy },
  { title: "Showing", url: "/showing", icon: Star },
  { title: "Bridleways", url: "/bridleways", icon: MapPin },
  { title: "Health", url: "/health", icon: Heart },
];

export function AppSidebar() {
  const [location] = useLocation();

  return (
    <Sidebar variant="sidebar" className="border-r border-sidebar-border bg-sidebar text-sidebar-foreground">
      <SidebarHeader className="p-6 border-b border-sidebar-border/50">
        <Link href="/" className="flex items-center gap-3">
          <div className="bg-sidebar-primary text-sidebar-primary-foreground p-2 rounded-md shadow-sm">
            <Leaf className="h-6 w-6" />
          </div>
          <div className="flex flex-col">
            <span className="font-serif font-bold text-lg leading-tight tracking-tight text-sidebar-primary">Fox Fell</span>
            <span className="text-xs uppercase tracking-widest text-sidebar-foreground/60 font-medium">Pony Riding</span>
          </div>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-sidebar-foreground/50 text-xs font-semibold tracking-wider uppercase mb-2 mt-4 px-4">Management</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => {
                const isActive = location === item.url || (item.url !== "/" && location.startsWith(item.url));
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild isActive={isActive} tooltip={item.title}>
                      <Link href={item.url} className={`flex items-center gap-3 px-4 py-2.5 rounded-md transition-all ${isActive ? 'bg-sidebar-accent text-sidebar-accent-foreground font-medium shadow-sm' : 'text-sidebar-foreground/80 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground'}`}>
                        <item.icon className={`h-5 w-5 ${isActive ? 'text-sidebar-primary' : 'text-sidebar-foreground/50'}`} />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel className="text-sidebar-foreground/50 text-xs font-semibold tracking-wider uppercase mb-2 mt-4 px-4">Disciplines &amp; Care</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {disciplineItems.map((item) => {
                const isActive = location === item.url || (item.url !== "/" && location.startsWith(item.url));
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild isActive={isActive} tooltip={item.title}>
                      <Link href={item.url} className={`flex items-center gap-3 px-4 py-2.5 rounded-md transition-all ${isActive ? 'bg-sidebar-accent text-sidebar-accent-foreground font-medium shadow-sm' : 'text-sidebar-foreground/80 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground'}`}>
                        <item.icon className={`h-5 w-5 ${isActive ? 'text-sidebar-primary' : 'text-sidebar-foreground/50'}`} />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background selection:bg-primary/20">
        <AppSidebar />
        <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
          <div className="h-16 flex items-center px-6 border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10 lg:hidden">
            <SidebarTrigger className="mr-4" />
            <span className="font-serif font-bold text-primary">Fox Fell</span>
          </div>
          <div className="flex-1 overflow-auto">
            <div className="max-w-6xl mx-auto p-6 md:p-8 lg:p-10 w-full animate-in fade-in duration-500">
              {children}
            </div>
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}
