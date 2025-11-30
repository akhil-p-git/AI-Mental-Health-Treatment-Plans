'use client';

import { useState } from 'react';
import { useClients } from '@/hooks/useClients';
import { SearchFilterBar } from '@/components/therapist/SearchFilterBar';
import { ClientCard } from '@/components/therapist/ClientCard';
import { ClientsTable } from '@/components/therapist/ClientsTable';
import { AddClientModal } from '@/components/therapist/AddClientModal';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { Button } from '@/components/ui/button';
import { LayoutGrid, List as ListIcon } from 'lucide-react';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';

export default function ClientsPage() {
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const { data, isLoading, isError, updateParams, params } = useClients({
    limit: 9, // 9 cards fits nice in 3x3 grid
  });

  if (isError) {
    return <div className="p-8 text-center text-red-500">Error loading clients.</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Clients</h1>
        <div className="flex items-center space-x-2">
          <Button
            variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
            size="icon"
            onClick={() => setViewMode('grid')}
          >
            <LayoutGrid className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === 'table' ? 'secondary' : 'ghost'}
            size="icon"
            onClick={() => setViewMode('table')}
          >
            <ListIcon className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <SearchFilterBar
        onSearch={(term) => updateParams({ search: term, page: 1 })}
        onStatusFilter={(status) => updateParams({ status, page: 1 })}
        onAddClient={() => setIsAddModalOpen(true)}
      />

      {isLoading ? (
        <div className="flex h-64 items-center justify-center">
          <LoadingSpinner size="lg" />
        </div>
      ) : (
        <>
          {data?.data.length === 0 ? (
            <div className="flex h-64 flex-col items-center justify-center rounded-lg border border-dashed">
              <p className="text-muted-foreground">No clients found.</p>
              <Button
                variant="link"
                onClick={() => updateParams({ search: '', status: 'ALL' })}
              >
                Clear filters
              </Button>
            </div>
          ) : (
            <>
              {viewMode === 'grid' ? (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {data?.data.map((client: any) => (
                    <ClientCard key={client.id} client={client} />
                  ))}
                </div>
              ) : (
                <ClientsTable clients={data?.data || []} />
              )}

              {data?.meta && data.meta.totalPages > 1 && (
                <div className="flex justify-center mt-8">
                  <Pagination>
                    <PaginationContent>
                      <PaginationItem>
                        <PaginationPrevious 
                          onClick={() => updateParams({ page: Math.max(1, params.page - 1) })}
                          className={params.page === 1 ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                        />
                      </PaginationItem>
                      {Array.from({ length: data.meta.totalPages }).map((_, i) => (
                        <PaginationItem key={i}>
                          <PaginationLink
                            isActive={params.page === i + 1}
                            onClick={() => updateParams({ page: i + 1 })}
                            className="cursor-pointer"
                          >
                            {i + 1}
                          </PaginationLink>
                        </PaginationItem>
                      ))}
                      <PaginationItem>
                        <PaginationNext 
                          onClick={() => updateParams({ page: Math.min(data.meta.totalPages, params.page + 1) })}
                          className={params.page === data.meta.totalPages ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                        />
                      </PaginationItem>
                    </PaginationContent>
                  </Pagination>
                </div>
              )}
            </>
          )}
        </>
      )}

      <AddClientModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
      />
    </div>
  );
}

