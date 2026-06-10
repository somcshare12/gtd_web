import { useQuery } from '@tanstack/react-query';

export interface DataRow {
  id:                 number;
  area:               string | null;
  category:           string | null;
  sub_Category:       string | null;
  captured_Item:      string | null;
  actionable:         string | null;
  outcome_Type:       string | null;
  next_Action:        string | null;
  allocated_Duration: string | null;
  due_Date:           string | null;
  priority:           string | null;
  status:             string | null;
}

export interface PagedResult {
  data: DataRow[];
  total: number;
  page: number;
  pageSize: number;
}

export interface QueryParams {
  page: number;
  pageSize: number;
  sortColumn: string;
  sortDir: string;
  filter: string;
}

const API_BASE = 'http://localhost:5062';

export function useTableData(params: QueryParams) {
  return useQuery<PagedResult>({
    queryKey: ['tableData', params],
    queryFn: async () => {
      const qs = new URLSearchParams({
        page:       String(params.page),
        pageSize:   String(params.pageSize),
        sortColumn: params.sortColumn,
        sortDir:    params.sortDir,
        filter:     params.filter,
      });
      const res = await fetch(`${API_BASE}/api/data?${qs}`);
      if (!res.ok) throw new Error('Network error');
      return res.json();
    },
    placeholderData: prev => prev,
  });
}