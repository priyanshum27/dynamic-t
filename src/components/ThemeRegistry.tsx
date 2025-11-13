'use client';

import { CssBaseline } from '@mui/material';
import { ThemeProvider } from '@mui/material/styles';
import { useAppSelector } from '@/store';
import { darkTheme, lightTheme } from '@/theme';

export default function ThemeRegistry({ children }: { children: React.ReactNode }) {
  const darkMode = useAppSelector((state) => state.table.darkMode);
  const theme = darkMode ? darkTheme : lightTheme;

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
}