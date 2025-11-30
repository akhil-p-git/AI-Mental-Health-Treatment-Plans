'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Home, BookOpen, Calendar, Target } from 'lucide-react';

export function ClientNavigation() {
  const pathname = usePathname();

  const items = [
    {
      title: 'Home',
      href: '/client/dashboard',
      icon: Home,
    },
    {
      title: 'My Plan',
      href: '/client/plan',
      icon: BookOpen,
    },
    {
      title: 'Sessions',
      href: '/client/sessions',
      icon: Calendar,
    },
    {
      title: 'Goals',
      href: '/client/goals',
      icon: Target,
    },
  ];

  return (
    <nav className="border-b bg-white px-4 shadow-sm">
      <div className="mx-auto flex max-w-5xl items-center space-x-4 sm:space-x-8">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-2 border-b-2 border-transparent py-4 text-sm font-medium text-muted-foreground transition-colors hover:border-primary/20 hover:text-primary',
                isActive && 'border-primary text-primary'
              )}
            >
              <Icon className="h-4 w-4" />
              <span>{item.title}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

