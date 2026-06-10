import { useState, useCallback } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
  type PaginationState,
} from '@tanstack/react-table';
import { useTableData, type DataRow } from '../hooks/useTableData';
import { useDebounce } from '../hooks/useDebounce';

const columns: ColumnDef<DataRow>[] = [
  { accessorKey: 'id',                 header: 'ID',               size: 60  },
  { accessorKey: 'area',               header: 'Area',             size: 120 },
  { accessorKey: 'category',           header: 'Category',         size: 120 },
  { accessorKey: 'sub_Category',       header: 'Sub-Category',     size: 130 },
  { accessorKey: 'captured_Item',      header: 'Captured Item',    size: 220 },
  { accessorKey: 'actionable',         header: 'Actionable',       size: 100 },
  { accessorKey: 'outcome_Type',       header: 'Outcome Type',     size: 130 },
  { accessorKey: 'next_Action',        header: 'Next Action',      size: 200 },
  { accessorKey: 'allocated_Duration', header: 'Duration',         size: 100 },
  { accessorKey: 'due_Date',           header: 'Due Date',         size: 110,
    cell: ({ getValue }) => {
      const v = getValue<string | null>();
      return v ? new Date(v).toLocaleDateString() : '—';
    }
  },
  { accessorKey: 'priority',           header: 'Priority',         size: 90,
    cell: ({ getValue }) => {
      const v = getValue<string | null>();
      const color = v === 'High'   ? '#ef4444'
                  : v === 'Medium' ? '#f59e0b'
                  : v === 'Low'    ? '#22c55e'
                  : '#8b949e';
      return <span style={{ color, fontWeight: 600 }}>{v ?? '—'}</span>;
    }
  },
  { accessorKey: 'status',             header: 'Status',           size: 110,
    cell: ({ getValue }) => {
      const v = getValue<string | null>();
      const color = v === 'Done'       ? '#22c55e'
                  : v === 'In Progress'? '#58a6ff'
                  : v === 'Blocked'    ? '#ef4444'
                  : '#8b949e';
      return <span style={{ color, fontWeight: 600 }}>{v ?? '—'}</span>;
    }
  },
];

export function DataTable() {
  const [sorting,    setSorting]    = useState<SortingState>([{ id: 'id', desc: false }]);
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 20 });
  const [filterInput, setFilterInput] = useState('');
  const debouncedFilter = useDebounce(filterInput, 350);

  const { data, isFetching, isError } = useTableData({
    page:       pagination.pageIndex + 1,
    pageSize:   pagination.pageSize,
    sortColumn: sorting[0]?.id   ?? 'id',
    sortDir:    sorting[0]?.desc ? 'desc' : 'asc',
    filter:     debouncedFilter,
  });

  const table = useReactTable({
    data:      data?.data ?? [],
    columns,
    pageCount: Math.ceil((data?.total ?? 0) / pagination.pageSize),
    state:     { sorting, pagination },
    onSortingChange:    setSorting,
    onPaginationChange: setPagination,
    manualSorting:    true,
    manualPagination: true,
    getCoreRowModel:  getCoreRowModel(),
  });

  return (
    <div className="table-wrapper">
      {/* Toolbar */}
      <div className="toolbar">
        <input
          className="search-input"
          placeholder="Search subsystem, parameter, status…"
          value={filterInput}
          onChange={e => { setFilterInput(e.target.value); setPagination(p => ({ ...p, pageIndex: 0 })); }}
        />
        <span className="record-count">
          {isFetching ? 'Loading…' : `${data?.total ?? 0} records`}
        </span>
        <select
          className="page-size-select"
          value={pagination.pageSize}
          onChange={e => setPagination({ pageIndex: 0, pageSize: Number(e.target.value) })}
        >
          {[10, 20, 50, 100].map(n => <option key={n} value={n}>{n} / page</option>)}
        </select>
      </div>

      {/* Table */}
      {isError ? (
        <div className="error-msg">Failed to load data. Check API connection.</div>
      ) : (
        <div className="table-scroll">
          <table className={isFetching ? 'fetching' : ''}>
            <thead>
              {table.getHeaderGroups().map(hg => (
                <tr key={hg.id}>
                  {hg.headers.map(h => (
                    <th
                      key={h.id}
                      style={{ width: h.getSize() }}
                      onClick={h.column.getToggleSortingHandler()}
                      className={h.column.getCanSort() ? 'sortable' : ''}
                    >
                      {flexRender(h.column.columnDef.header, h.getContext())}
                      <span className="sort-icon">
                        {h.column.getIsSorted() === 'asc'  ? ' ▲'
                       : h.column.getIsSorted() === 'desc' ? ' ▼'
                       : h.column.getCanSort()             ? ' ⇅' : ''}
                      </span>
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody>
              {table.getRowModel().rows.map(row => (
                <tr key={row.id}>
                  {row.getVisibleCells().map(cell => (
                    <td key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))}
              {table.getRowModel().rows.length === 0 && !isFetching && (
                <tr><td colSpan={columns.length} className="empty-msg">No records found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      <div className="pagination">
        <button onClick={() => table.setPageIndex(0)}          disabled={!table.getCanPreviousPage()}>«</button>
        <button onClick={() => table.previousPage()}           disabled={!table.getCanPreviousPage()}>‹</button>
        <span className="page-info">
          Page <strong>{pagination.pageIndex + 1}</strong> of <strong>{table.getPageCount() || 1}</strong>
        </span>
        <button onClick={() => table.nextPage()}               disabled={!table.getCanNextPage()}>›</button>
        <button onClick={() => table.setPageIndex(table.getPageCount() - 1)} disabled={!table.getCanNextPage()}>»</button>
      </div>
    </div>
  );
}