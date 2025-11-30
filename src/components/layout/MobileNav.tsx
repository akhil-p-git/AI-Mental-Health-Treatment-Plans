'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { LayoutDashboard, Users, Calendar, Settings } from 'lucide-react';

export function MobileNav() {
  const pathname = usePathname();

  // Simplified items for mobile bottom nav
  const items = [
    {
      title: 'Dashboard',
      href: '/therapist/dashboard',
      icon: LayoutDashboard,
    },
    {
      title: 'Clients',
      href: '/therapist/clients',
      icon: Users,
    },
    {
      title: 'Sessions',
      href: '/therapist/sessions',
      icon: Calendar,
    },
    {
      title: 'Settings',
      href: '/therapist/settings',
      icon: Settings,
    },
  ];

  if (!pathname?.startsWith('/therapist')) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 border-t bg-background md:hidden">
      <nav className="flex h-16 items-center justify-around px-4">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-col items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-primary',
                isActive && 'text-primary'
              )}
            >
              <Icon className="h-5 w-5" />
              <span>{item.title}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

