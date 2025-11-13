import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { TableState, Column, TableRow } from '@/types';

const defaultColumns: Column[] = [
  {
    field: 'name',
    headerName: 'Name',
    width: 150,
    visible: true,
    order: 0,
    editable: true,
    validation: { required: true }
  },
  {
    field: 'email',
    headerName: 'Email',
    width: 200,
    visible: true,
    order: 1,
    editable: true,
    validation: { required: true, pattern: '^[\\w-\\.]+@([\\w-]+\\.)+[\\w-]{2,4}$' }
  },
  {
    field: 'age',
    headerName: 'Age',
    width: 100,
    visible: true,
    order: 2,
    type: 'number',
    editable: true,
    validation: { required: true, min: 18, max: 100 }
  },
  {
    field: 'role',
    headerName: 'Role',
    width: 150,
    visible: true,
    order: 3,
    editable: true,
  }
];

const initialState: TableState = {
  rows: [],
  columns: defaultColumns,
  loading: false,
  error: null,
  darkMode: false
};

const tableSlice = createSlice({
  name: 'table',
  initialState,
  reducers: {
    setRows: (state, action: PayloadAction<TableRow[]>) => {
      state.rows = action.payload;
    },
    addRow: (state, action: PayloadAction<TableRow>) => {
      state.rows.push(action.payload);
    },
    updateRow: (state, action: PayloadAction<TableRow>) => {
      const index = state.rows.findIndex(row => row.id === action.payload.id);
      if (index !== -1) {
        state.rows[index] = action.payload;
      }
    },
    deleteRow: (state, action: PayloadAction<string>) => {
      state.rows = state.rows.filter(row => row.id !== action.payload);
    },
    setColumns: (state, action: PayloadAction<Column[]>) => {
      state.columns = action.payload;
    },
    addColumn: (state, action: PayloadAction<Column>) => {
      state.columns.push(action.payload);
    },
    updateColumnVisibility: (state, action: PayloadAction<{ field: string; visible: boolean }>) => {
      const column = state.columns.find(col => col.field === action.payload.field);
      if (column) {
        column.visible = action.payload.visible;
      }
    },
    updateColumnOrder: (state, action: PayloadAction<Column[]>) => {
      state.columns = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    toggleDarkMode: (state) => {
      state.darkMode = !state.darkMode;
    }
  }
});

export const {
  setRows,
  addRow,
  updateRow,
  deleteRow,
  setColumns,
  addColumn,
  updateColumnVisibility,
  updateColumnOrder,
  setLoading,
  setError,
  toggleDarkMode
} = tableSlice.actions;

export default tableSlice.reducer;