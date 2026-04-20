import React from 'react'
import { createTheme, ThemeProvider, CssBaseline, Box, Container, Typography, Button } from '@mui/material'
import ColorPicker from './components/ColorPicker'
import useLocalStorage from './hooks/useLocalStorage'

const getDesignTokens = (mode) => ({
  palette: {
    mode,
    primary: { main: '#6366f1' },
    background: { default: mode === 'light' ? '#f4f6f8' : '#0a0a0a', paper: mode === 'light' ? '#ffffff' : '#1a1a1a' },
  },
  typography: { fontFamily: '"Inter","Roboto","Helvetica",sans-serif' },
})

export default function App() {
  const [mode, setMode] = useLocalStorage('colorPickerTheme', 'light')
  const theme = React.useMemo(() => createTheme(getDesignTokens(mode)), [mode])

  const toggleMode = () => setMode(mode === 'light' ? 'dark' : 'light')

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', transition: 'background 0.3s' }}>
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', p: 2 }}>
          <Button onClick={toggleMode} sx={{ color: 'text.primary' }}>
            {mode === 'light' ? 'Dark Mode' : 'Light Mode'}
          </Button>
        </Box>
        <Container maxWidth="md" sx={{ py: 4 }}>
          <Typography variant="h3" align="center" sx={{ mb: 1, fontWeight: 700, color: 'text.primary' }}>
            Color Picker
          </Typography>
          <Typography variant="body1" align="center" sx={{ mb: 4, color: 'text.secondary' }}>
            Pick a color and copy the hex value
          </Typography>
          <ColorPicker />
        </Container>
      </Box>
    </ThemeProvider>
  )
}
