'use client';

import { Box } from '@mui/material';
import TableManager from '@/components/TableManager';

export default function Page() {
  return (
    <Box sx={{ height: '100vh', p: 0 }}>
      <TableManager />
    </Box>
  );
}