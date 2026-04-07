"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { LayoutDashboard, Users, Camera, Receipt, CalendarPlus, Settings, Mail, Activity } from "lucide-react"

export function MainNav({
  className,
  ...props
}: React.HTMLAttributes<HTMLElement>) {
  const pathname = usePathname()

  const routes = [
    {
      href: "/dashboard",
      label: "Dashboard",
      icon: LayoutDashboard,
      active: pathname === "/dashboard",
    },
    {
      href: "/bookings",
      label: "Bookings",
      icon: Camera,
      active: pathname === "/bookings",
    },
    {
      href: "/system-hub",
      label: "System Hub",
      icon: Activity,
      active: pathname === "/system-hub",
    },
    {
      href: "/clients",
      label: "Client CRM",
      icon: Users,
      active: pathname === "/clients",
    },
    {
      href: "/outreach",
      label: "Outreach",
      icon: Mail,
      active: pathname === "/outreach",
    },
    {
      href: "/accounting",
      label: "Accounting",
      icon: Receipt,
      active: pathname === "/accounting",
    },
    {
      href: "/leads",
      label: "Leads",
      icon: CalendarPlus,
      active: pathname === "/leads",
    },
    {
      href: "/setup",
      label: "Setup",
      icon: Settings,
      active: pathname === "/setup",
    },
  ]

  return (
    <nav
      className={cn("flex items-center space-x-4 lg:space-x-6", className)}
      {...props}
    >
      {routes.map((route) => (
        <Link
          key={route.href}
          href={route.href}
          className={cn(
            "text-sm font-medium transition-colors hover:text-primary flex items-center gap-2",
            route.active
              ? "text-stone-900"
              : "text-stone-500"
          )}
        >
          <route.icon className="h-4 w-4" />
          {route.label}
        </Link>
      ))}
    </nav>
  )
}
