export interface Column {
  field: string;
  headerName: string;
  width: number;
  visible: boolean;
  order: number;
  editable?: boolean;
  type?: 'string' | 'number' | 'date';
  validation?: {
    required?: boolean;
    min?: number;
    max?: number;
    pattern?: string;
  };
}

export interface TableRow {
  id: string;
  [key: string]: any;
}

export interface TableState {
  rows: TableRow[];
  columns: Column[];
  loading: boolean;
  error: string | null;
  darkMode: boolean;
}

export interface RootState {
  table: TableState;
}