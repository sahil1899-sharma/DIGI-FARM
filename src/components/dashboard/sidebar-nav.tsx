
"use client";

import { usePathname } from "next/navigation";
import {
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
} from "@/components/ui/sidebar";
import {
  Bug,
  FlaskConical,
  LayoutDashboard,
  Leaf,
  Sprout,
  Settings,
  User,
  MessageSquareQuote,
  Home,
  Star,
  BotMessageSquare,
  CalendarDays,
  Recycle,
  RadioTower,
  BookOpenCheck,
} from "lucide-react";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { PlaceHolderImages } from "@/lib/placeholder-images";

const navItems = [
  {
    href: "/",
    icon: <Home />,
    label: "Main Menu",
  },
  {
    href: "/dashboard",
    icon: <LayoutDashboard />,
    label: "Dashboard",
  },
  {
    href: "/dashboard/crop-recommendation",
    icon: <Leaf />,
    label: "Crop Recommendation",
  },
  {
    href: "/dashboard/crop-calendar",
    icon: <CalendarDays />,
    label: "Crop Calendar",
  },
  {
    href: "/dashboard/fertilizer-planner",
    icon: <FlaskConical />,
    label: "Fertilizer Planner",
  },
  {
    href: "/dashboard/pest-detection",
    icon: <Bug />,
    label: "Pest Detection",
  },
  {
    href: "/dashboard/sensor-hub",
    icon: <RadioTower />,
    label: "Sensor Hub",
  },
  {
    href: "/dashboard/sustainability",
    icon: <Recycle />,
    label: "Sustainability",
  },
    {
    href: "/dashboard/agristack-insights",
    icon: <BookOpenCheck />,
    label: "AgriStack Insights",
  },
  {
    href: "/dashboard/ask-expert",
    icon: <MessageSquareQuote />,
    label: "Ask an Expert",
  },
  {
    href: "/dashboard/chatbot",
    icon: <BotMessageSquare />,
    label: "Chat with AI",
  },
  {
    href: "/dashboard/feedback",
    icon: <Star />,
    label: "Feedback",
  }
];

export function SidebarNav() {
  const pathname = usePathname();
  const userAvatar = PlaceHolderImages.find((img) => img.id === "user-avatar");

  return (
    <>
      <SidebarHeader>
        <div className="flex items-center gap-2 p-2">
          <Sprout className="h-8 w-8 text-primary" />
          <div className="text-xl font-bold whitespace-nowrap transition-opacity duration-300 group-data-[collapsible=icon]:opacity-0 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            DIGI FARM
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {navItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton
                asChild
                isActive={pathname === item.href}
                tooltip={item.label}
              >
                <Link href={item.href} prefetch={true}>
                  {item.icon}
                  <span>{item.label}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip="Settings">
              <Settings />
              <span>Settings</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
             <SidebarMenuButton tooltip="Profile">
                <Avatar className="h-6 w-6">
                  {userAvatar && <AvatarImage src={userAvatar.imageUrl} alt="User Avatar" data-ai-hint={userAvatar.imageHint} />}
                  <AvatarFallback>
                    <User />
                  </AvatarFallback>
                </Avatar>
              <span>Profile</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </>
  );
}
