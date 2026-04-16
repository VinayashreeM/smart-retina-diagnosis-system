import { LayoutDashboard, Upload, FileText, Settings, LogOut, Eye } from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { useLocation } from "react-router-dom";
import { useLanguage } from "@/hooks/useLanguage";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";

const menuItems = [
  { key: "dashboard", url: "/dashboard", icon: LayoutDashboard },
  { key: "uploadImage", url: "/upload", icon: Upload },
  { key: "reports", url: "/reports", icon: FileText },
  { key: "settings", url: "/settings", icon: Settings }
];

export function AppSidebar() {
  const { open } = useSidebar();
  const location = useLocation();
  const { t } = useLanguage();

  const currentPath = location.pathname;

  return (
    <Sidebar className="border-r border-sidebar-border">
      <SidebarContent>

        {/* Header */}
        <div className="px-6 py-4 border-b border-sidebar-border">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-gradient-primary flex items-center justify-center">
              <Eye className="h-6 w-6 text-white" />
            </div>
            {open && (
              <div>
                <h2 className="font-bold text-sidebar-foreground text-sm">Retina AI</h2>
                <p className="text-xs text-sidebar-foreground/60">{t("diseaseDetection")}</p>
              </div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <SidebarGroup>
          <SidebarGroupLabel>{t("navigation")}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.key}>
                  <SidebarMenuButton
                    asChild
                    tooltip={!open ? t(item.key) : undefined}
                  >
                    <NavLink
                      to={item.url}
                      className="hover:bg-sidebar-accent"
                      activeClassName="bg-sidebar-accent text-sidebar-primary font-medium"
                    >
                      <item.icon className="h-4 w-4" />
                      {open && <span>{t(item.key)}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Logout */}
        <div className="mt-auto p-4">
          <SidebarMenuItem>
            <SidebarMenuButton asChild tooltip={!open ? t("logout") : undefined}>
              <NavLink to="/auth" className="hover:bg-sidebar-accent text-destructive">
                <LogOut className="h-4 w-4" />
                {open && <span>{t("logout")}</span>}
              </NavLink>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </div>

      </SidebarContent>
    </Sidebar>
  );
}
