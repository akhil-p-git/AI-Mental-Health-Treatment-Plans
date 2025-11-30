"use client"

import { useState, type ReactNode } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ChevronDown, ChevronUp } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

interface PlanSectionProps {
  title: string
  icon?: LucideIcon
  description?: string
  defaultOpen?: boolean
  actions?: ReactNode
  children: ReactNode
  className?: string
  contentClassName?: string
}

export function PlanSection({
  title,
  icon: Icon,
  description,
  defaultOpen = true,
  actions,
  children,
  className,
  contentClassName,
}: PlanSectionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen)

  return (
    <Card className={cn('shadow-sm', className)}>
      <CardHeader className="flex flex-row items-start justify-between space-y-0">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            {Icon && <Icon className="h-4 w-4 text-zinc-500" />}
            <CardTitle className="text-base font-semibold">{title}</CardTitle>
          </div>
          {description && <p className="text-sm text-zinc-500">{description}</p>}
        </div>
        <div className="flex items-center gap-2">
          {actions}
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-zinc-500"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-label={isOpen ? 'Collapse section' : 'Expand section'}
          >
            {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </Button>
        </div>
      </CardHeader>
      {isOpen && <CardContent className={cn('space-y-4', contentClassName)}>{children}</CardContent>}
    </Card>
  )
}

