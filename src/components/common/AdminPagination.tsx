import { Button } from "@/components/ui/button";

interface AdminPaginationProps {
  pagination?: {
    page: number;
    pageSize: number;
    totalPages: number;
    totalItems: number;
    hasNext?: boolean;
    hasPrev?: boolean;
  };
  onPageChange?: (page: number) => void;
}

export const AdminPagination = ({ pagination, onPageChange }: AdminPaginationProps) => {
  if (!pagination || pagination.totalItems === 0) return null;

  const startItem =
    pagination.totalItems === 0
      ? 0
      : (pagination.page - 1) * pagination.pageSize + 1;
  const endItem = Math.min(
    pagination.page * pagination.pageSize,
    pagination.totalItems
  );

  return (
    <div className="w-full flex flex-col sm:flex-row justify-between items-center gap-4 text-sm text-muted-foreground px-4 sm:px-6 py-4 border-t border-border bg-muted/20">
      <div className="font-medium">
        Showing <span className="font-semibold text-foreground">{startItem}</span> to{" "}
        <span className="font-semibold text-foreground">{endItem}</span> of{" "}
        <span className="font-semibold text-foreground">{pagination.totalItems}</span> records
      </div>

      {pagination.totalPages > 1 && (
        <div className="flex items-center gap-2">
          <Button
            onClick={() => onPageChange?.(Math.max(1, pagination.page - 1))}
            disabled={pagination.page <= 1}
            size="sm"
            className="shadow-sm"
          >
            Previous
          </Button>

          <div className="flex items-center justify-center min-w-[2.5rem]">
            <span className="text-sm font-semibold text-foreground">
              {pagination.page}
            </span>
          </div>

          <Button
            onClick={() =>
              onPageChange?.(Math.min(pagination.totalPages, pagination.page + 1))
            }
            disabled={pagination.page >= pagination.totalPages}
            size="sm"
            className="shadow-sm"
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
};
