'use client';

import { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  IconButton,
  TextField,
  Toolbar,
  Typography,
  Tooltip,
} from '@mui/material';
import {
  DataGrid,
  GridColDef,
  GridToolbar,
} from '@mui/x-data-grid';
import {
  LightMode,
  DarkMode,
  Visibility,
  FileUpload,
  FileDownload,
} from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '@/store';
import { toggleDarkMode, setRows, updateRow, deleteRow, setLoading, setError } from '@/store/slices/tableSlice';
import Papa from 'papaparse';
import { saveAs } from 'file-saver';
import ManageColumnsModal from './ManageColumnsModal';
import { TableRow } from '@/types';

export default function TableManager() {
  const dispatch = useAppDispatch();
  const { rows, columns, darkMode, loading } = useAppSelector((state) => state.table);
  const [searchTerm, setSearchTerm] = useState('');
  const [isManageColumnsOpen, setIsManageColumnsOpen] = useState(false);
  const [filteredRows, setFilteredRows] = useState<TableRow[]>(rows || []);

  // Update filtered rows when search term or rows change
  useEffect(() => {
    if (!searchTerm) {
      setFilteredRows(rows);
      return;
    }
    const filtered = rows.filter((row) =>
      Object.entries(row).some(([key, value]) => {
        if (key === 'id') return false;
        return String(value || '').toLowerCase().includes(searchTerm.toLowerCase());
      })
    );
    setFilteredRows(filtered);
  }, [searchTerm, rows]);

  const gridColumns: GridColDef[] = columns
    .filter((col) => col.visible)
    .sort((a, b) => a.order - b.order)
    .map((col) => ({
      field: col.field,
      headerName: col.headerName,
      width: col.width,
      editable: col.editable,
      type: col.type as 'string' | 'number' | 'date',
      flex: 1,
    }));



  // CSV import handler with sequential ID generation
  function handleImport(file?: File) {
    if (!file) return;
    dispatch(setLoading(true));

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: results => {
        try {
          const data = results.data as any[];
          if (!Array.isArray(data) || data.length === 0) {
            dispatch(setError('No valid data in CSV file'));
            return;
          }

          // Convert column names to lowercase and map to table structure
          const normalized = data.map((d, index) => ({
            id: String(index + 1),
            name: String(d.name || d.Name || '').trim(),
            email: String(d.email || d.Email || '').trim(),
            age: Number(d.age || d.Age || 0),
            role: String(d.role || d.Role || '').trim()
          }));

          dispatch(setRows(normalized));
          setFilteredRows(normalized);
          dispatch(setError(null));
        } catch (err) {
          console.error('Error processing CSV:', err);
          dispatch(setError('Failed to process CSV data'));
        } finally {
          dispatch(setLoading(false));
        }
      },
      error: err => {
        dispatch(setError('Failed to parse CSV file'));
        dispatch(setLoading(false));
      }
    });
  }

  // Adapter for the file input change event so we can clear the input value after reading
  const handleFileInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    handleImport(file);
    if (event.target) (event.target as HTMLInputElement).value = '';
  };

  const handleExport = () => {
    const visibleColumns = columns.filter((col) => col.visible);
    const csvData = [
      visibleColumns.map((col) => col.headerName),
      ...filteredRows.map((row) =>
        visibleColumns.map((col) => row[col.field] ?? '')
      ),
    ];
    const csv = Papa.unparse(csvData);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    saveAs(blob, 'table-data.csv');
  };

  const handleRowUpdate = (newRow: TableRow) => {
    dispatch(updateRow(newRow));
    return newRow;
  };

  const handleRowDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this row?')) {
      dispatch(deleteRow(id));
    }
  };

  return (
    <Box sx={{ height: '100vh', width: '100%', p: 3, overflow: 'hidden' }}>
      <Paper elevation={3} sx={{ 
        height: 'calc(100% - 48px)', // account for padding
        p: 3,
        bgcolor: darkMode ? '#181818' : '#fff',
        color: darkMode ? '#f5f5f5' : '#222',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'auto',
        '& .MuiDataGrid-root': {
          border: 'none',
          WebkitFontSmoothing: 'auto',
          letterSpacing: 'normal',
        }
      }}>
        <Toolbar sx={{ mb: 2 }}>
          <Typography variant="h4" component="h1" sx={{ flexGrow: 1, color: darkMode ? '#f5f5f5' : '#222' }}>
            Dynamic Data Table
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            <TextField
              size="small"
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              sx={{ mr: 2 }}
            />
            <input
              type="file"
              accept=".csv"
              id="csv-upload"
              hidden
              onChange={handleFileInputChange}
            />
            <Tooltip title="Import CSV">
              <label htmlFor="csv-upload">
                <IconButton component="span">
                  <FileUpload />
                </IconButton>
              </label>
            </Tooltip>
            <Tooltip title="Export CSV">
              <IconButton onClick={handleExport}>
                <FileDownload />
              </IconButton>
            </Tooltip>
            <Tooltip title="Manage Columns">
              <IconButton onClick={() => setIsManageColumnsOpen(true)}>
                <Visibility />
              </IconButton>
            </Tooltip>
            <Tooltip title="Toggle Theme">
              <IconButton onClick={() => dispatch(toggleDarkMode())}>
                {darkMode ? <LightMode /> : <DarkMode />}
              </IconButton>
            </Tooltip>
          </Box>
        </Toolbar>



        <DataGrid
          rows={filteredRows}
          columns={gridColumns}
          loading={loading}
          getRowId={(row) => row.id}
          initialState={{
            pagination: { paginationModel: { pageSize: 10 } },
          }}
          pageSizeOptions={[10, 25, 50]}
          autoHeight
          slots={{ toolbar: GridToolbar }}
          slotProps={{
            toolbar: {
              showQuickFilter: true,
              quickFilterProps: { debounceMs: 500 },
            },
          }}
          processRowUpdate={handleRowUpdate}
          onProcessRowUpdateError={(error) => {
            console.error('Error updating row:', error);
          }}
          sx={{
            flex: 1,
            minHeight: 400,
            width: '100%',
            bgcolor: darkMode ? '#121212' : '#fff',
            color: darkMode ? '#ffffff' : '#222',
            border: 'none',
            borderRadius: 2,
            '& .MuiDataGrid-main': {
              color: darkMode ? '#ffffff' : '#222',
            },
            '& .MuiDataGrid-cell': {
              borderBottom: darkMode ? '1px solid rgba(255, 255, 255, 0.12)' : '1px solid rgba(0, 0, 0, 0.12)',
              color: darkMode ? '#ffffff' : '#222',
              fontSize: '0.875rem',
              padding: '8px 16px',
            },
            '& .MuiDataGrid-columnHeaders': {
              backgroundColor: darkMode ? '#1e1e1e' : '#f5f5f5',
              borderBottom: darkMode ? '2px solid rgba(255, 255, 255, 0.12)' : '2px solid rgba(0, 0, 0, 0.12)',
              color: darkMode ? '#ffffff' : '#222',
            },
            '& .MuiDataGrid-columnHeader': {
              color: darkMode ? '#ffffff' : '#222',
              fontWeight: 600,
            },
            '& .MuiDataGrid-row': {
              backgroundColor: darkMode ? '#121212' : '#ffffff',
              '&:hover': {
                backgroundColor: darkMode ? '#1e1e1e' : '#f5f5f5',
              },
              '&.Mui-selected': {
                backgroundColor: darkMode ? '#2e2e2e' : '#e3f2fd',
                '&:hover': {
                  backgroundColor: darkMode ? '#3e3e3e' : '#d3e8fb',
                },
              },
            },
            '& .MuiDataGrid-footerContainer': {
              borderTop: darkMode ? '2px solid rgba(255, 255, 255, 0.12)' : '2px solid rgba(0, 0, 0, 0.12)',
              backgroundColor: darkMode ? '#1e1e1e' : '#f5f5f5',
            },
            '& .MuiTablePagination-root, & .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows': {
              color: darkMode ? '#ffffff' : '#222',
            },
            '& .MuiIconButton-root': {
              color: darkMode ? '#ffffff' : '#222',
            },
            '& .MuiDataGrid-toolbarContainer': {
              backgroundColor: darkMode ? '#1e1e1e' : '#f5f5f5',
              padding: '8px 16px',
              '& .MuiButton-root': {
                color: darkMode ? '#ffffff' : '#222',
              },
              '& .MuiInputBase-root': {
                color: darkMode ? '#ffffff' : '#222',
                backgroundColor: darkMode ? '#121212' : '#ffffff',
              },
            },
            '& .MuiDataGrid-virtualScroller': {
              backgroundColor: darkMode ? '#121212' : '#ffffff',
            },
            '& .MuiDataGrid-overlay': {
              backgroundColor: 'transparent',
            },
          }}
        />
      </Paper>
      <ManageColumnsModal
        open={isManageColumnsOpen}
        onClose={() => setIsManageColumnsOpen(false)}
      />
    </Box>
  );
}