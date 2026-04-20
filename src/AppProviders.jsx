import { createTheme, ThemeProvider, CssBaseline } from '@mui/material/styles'
import CssVarsProvider from '@mui/unnamed-export'

const getDesignTokens = (mode) => ({
  palette: {
    mode,
    primary: {
      main: '#6366f1',
    },
    background: {
      default: mode === 'light' ? '#f4f6f8' : '#0a0a0a',
      paper: mode === 'light' ? '#ffffff' : '#1a1a1a',
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", sans-serif',
  },
})

export default function AppProviders({ children }) {
  const [mode, setMode] = React.useState('light')

  React.useEffect(() => {
    const saved = localStorage.getItem('colorPickerTheme')
    if (saved === 'dark' || saved === 'light') setMode(saved)
    else if (window.matchMedia('(prefers-color-scheme: dark)').matches) setMode('dark')
  }, [])

  const theme = React.useMemo(() => createTheme(getDesignTokens(mode)), [mode])

  const toggleMode = () => {
    const next = mode === 'light' ? 'dark' : 'light'
    setMode(next)
    localStorage.setItem('colorPickerTheme', next)
  }

  return (
    <ThemeProvider theme={theme}>
      <CssVarsProvider mode={mode} modeStorageKey="colorPickerTheme">
        <CssBaseline />
        {children}
      </CssVarsProvider>
    </ThemeProvider>
  )
}
