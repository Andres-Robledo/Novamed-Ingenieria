'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Archive,
  FileText,
  LayoutGrid,
  Settings,
  Wrench,
  PanelLeft,
  Bell,
  Save,
  History,
} from 'lucide-react';
import React, { useContext, useRef, useState, useEffect } from 'react';

import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from '@/components/ui/sidebar';
import { Logo } from '@/components/logo';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { UserNav } from '@/components/user-nav';
import { ThemeToggle } from '@/components/theme-toggle';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { UserProvider } from '@/context/user-context';
import { CompanyProvider, CompanyContext } from '@/context/company-context';
import { useToast } from '@/hooks/use-toast';
import { EquipmentProvider } from '@/context/equipment-context';
import { ClientOnly } from '@/components/client-only';

const navItems = [
  { href: '/dashboard', icon: LayoutGrid, label: 'Inicio' },
  { href: '/inventory', icon: Archive, label: 'Inventario' },
  { href: '/maintenance', icon: Wrench, label: 'Cronograma' },
  { href: '/activity', icon: History, label: 'Actividad' },
  { href: '/compliance', icon: FileText, label: 'Cumplimiento' },
  { href: '/settings', icon: Settings, label: 'Configuración' },
];

function MainSidebar() {
  const { state } = useSidebar();
  const { companyName, companyLogo } = useContext(CompanyContext);

  return (
    <Sidebar>
      <SidebarHeader>
        <div className="flex flex-col items-start pt-2 gap-2 group-data-[state=expanded]:px-4">
          <div className="flex items-center justify-start focus:outline-none focus:ring-2 focus:ring-sidebar-ring rounded-md w-64 h-32">
            <ClientOnly>
              {companyLogo ? (
                <img src={companyLogo} alt={companyName} className="h-full w-full object-contain" />
              ) : (
                <Logo className="h-full w-full" />
              )}
            </ClientOnly>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <div className="px-4">
          <h2 className="text-2xl font-bold group-data-[state=expanded]:block hidden">DOTACIÓN</h2>
        </div>
        <SidebarMenu>
          {navItems.map((item) => (
            <SidebarMenuItem key={item.href} className="w-72" style={{ paddingLeft: '15px' }}>
              <SidebarMenuButton
                asChild
                tooltip={state === 'collapsed' ? item.label : undefined}
              >
                <Link href={item.href}>
                  <item.icon className="h-7 w-7" strokeWidth={2.5} />
                  <span className="text-lg">{item.label}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
    </Sidebar>
  );
}

function MobileSidebar() {
  const { companyName, companyLogo } = useContext(CompanyContext);
  return (
    <ClientOnly>
      <Sheet>
        <SheetTrigger asChild>
          <Button size="icon" variant="outline" className="sm:hidden h-12 w-12">
            <PanelLeft className="h-6 w-6" />
            <span className="sr-only">Abrir Menú</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="sm:max-w-xs">
          <nav className="grid gap-6 text-lg font-medium">
            <Link
              href="#"
              className="group flex h-10 shrink-0 items-center justify-center gap-2 rounded-full bg-primary text-lg font-semibold text-primary-foreground md:text-base"
            >
              {companyLogo ? (
                <img src={companyLogo} alt={companyName} className="h-8 w-8" />
              ) : (
                <Logo className="h-8 w-8" />
              )}
              <span className="sr-only">{companyName}</span>
            </Link>
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-4 px-2.5 text-muted-foreground hover:text-foreground"
              >
                <item.icon className="h-5 w-5" />
                {item.label}
              </Link>
            ))}
          </nav>
        </SheetContent>
      </Sheet>
    </ClientOnly>
  );
}

function Header() {
  return (
    <header className="sticky top-0 z-30 flex h-20 items-center gap-4 border-b bg-background px-4 py-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6 sm:py-4">
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <SidebarTrigger className="hidden sm:flex h-12 w-12" variant="outline" />
          </TooltipTrigger>
          <TooltipContent>
            <p>Menú</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>

      <MobileSidebar />

      <ClientOnly>
        <div className="ml-auto flex items-center gap-4">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <ThemeToggle />
              </TooltipTrigger>
              <TooltipContent>
                <p>Tema</p>
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline" size="icon" className="h-12 w-12">
                  <Bell className="h-6 w-6" />
                  <span className="sr-only">Ver notificaciones</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Ver notificaciones</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <UserNav />
        </div>
      </ClientOnly>
    </header>
  );
}

function LayoutWrapper({ children }: { children: React.ReactNode }) {
    const { state } = useSidebar();
    return (
        <div className="flex min-h-screen w-full">
            <div 
                className="hidden md:block"
                style={{
                  boxShadow: state === 'expanded' ? '5px 0px 15px -3px rgba(0,0,0,0.3)' : 'none',
                }}
              >
              <MainSidebar />
            </div>
            <div className="flex flex-1 flex-col">
                <Header />
                <main className="flex-1 p-4 sm:px-6 sm:py-0">{children}</main>
            </div>
        </div>
    );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <UserProvider>
      <CompanyProvider>
        <EquipmentProvider>
          <SidebarProvider>
            <LayoutWrapper>{children}</LayoutWrapper>
          </SidebarProvider>
        </EquipmentProvider>
      </CompanyProvider>
    </UserProvider>
  );
}
