import React, { useState, useCallback, useRef, useEffect } from 'react'
import {
  Box,
  Paper,
  Slider,
  TextField,
  IconButton,
  Tooltip,
  Typography,
  Stack,
  Chip,
} from '@mui/material'

const CopyIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/></svg>
)

const CheckIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/></svg>
)

const PaletteIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 22C6.49 22 2 17.51 2 12S6.49 2 12 2s10 4 10 10-4.51 10-10 10zm-1-15l5 4-1.5 1.5L14 12l-3 3V7z"/></svg>
)

const ContrastIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zM4 12c0-4.42 3.58-8 8-8 1.85 0 3.55.63 4.9 1.69C15.01 7.22 14 9.44 14 12s1.01 4.78 2.9 6.31C15.55 19.37 13.85 20 12 20c-4.42 0-8-3.58-8-8z"/></svg>
)

// --- HSV <-> Hex / RGB utilities ---
function hsvToRgb(h, s, v) {
  h = ((h % 360) + 360) % 360
  const s1 = s / 100, v1 = v / 100
  const c = v1 * s1
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1))
  const m = v1 - c
  let r = 0, g = 0, b = 0
  if (h < 60) { r = c; g = x }
  else if (h < 120) { r = x; g = c }
  else if (h < 180) { g = c; b = x }
  else if (h < 240) { g = x; b = c }
  else if (h < 300) { r = x; b = c }
  else { r = c; b = x }
  return {
    r: Math.round((r + m) * 255),
    g: Math.round((g + m) * 255),
    b: Math.round((b + m) * 255),
  }
}

function rgbToHex(r, g, b) {
  return '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('')
}

function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result ? { r: parseInt(result[1], 16), g: parseInt(result[2], 16), b: parseInt(result[3], 16) } : null
}

function rgbToHsv(r, g, b) {
  r /= 255; g /= 255; b /= 255
  const max = Math.max(r, g, b), min = Math.min(r, g, b)
  const d = max - min
  let h = 0
  if (d !== 0) {
    if (max === r) h = ((g - b) / d + 6) % 6 * 60
    else if (max === g) h = (b - r) / d + 60 * 2
    else h = (r - g) / d + 60 * 4
  }
  const s = max === 0 ? 0 : (d / max) * 100
  const v = max * 100
  return { h: Math.round(h), s: Math.round(s * 10) / 10, v: Math.round(v * 10) / 10 }
}

// --- Saturation/Value Picker ---
function SVPicker({ hsv, onChange }) {
  const boxRef = useRef(null)
  const [dragging, setDragging] = useState(false)

  const handleMove = useCallback((e) => {
    if (!boxRef.current) return
    const rect = boxRef.current.getBoundingClientRect()
    const clientX = e.touches ? e.touches[0].clientX : e.clientX
    const clientY = e.touches ? e.touches[0].clientY : e.clientY
    const x = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width))
    const y = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height))
    onChange({ s: x * 100, v: (1 - y) * 100 })
  }, [onChange])

  const handleMouseDown = useCallback((e) => {
    setDragging(true)
    handleMove(e)
  }, [handleMove])

  const handleTouchStart = useCallback((e) => {
    setDragging(true)
    handleMove(e)
  }, [handleMove])

  useEffect(() => {
    if (!dragging) return
    const handleUp = () => setDragging(false)
    const handleMove = (e) => handleMove(e)
    window.addEventListener('mouseup', handleUp)
    window.addEventListener('mousemove', handleMove)
    window.addEventListener('touchend', handleUp)
    window.addEventListener('touchmove', handleMove)
    return () => {
      window.removeEventListener('mouseup', handleUp)
      window.removeEventListener('mousemove', handleMove)
      window.removeEventListener('touchend', handleUp)
      window.removeEventListener('touchmove', handleMove)
    }
  }, [dragging, handleMove])

  const { r, g, b } = hsvToRgb(hsv.h, 100, 100)
  const bgGradient = `linear-gradient(to top, #000 0%, transparent 100%), linear-gradient(to right, #fff 0%, rgb(${r},${g},${b}) 100%)`

  return (
    <Box
      ref={boxRef}
      onMouseDown={handleMouseDown}
      onTouchStart={handleTouchStart}
      sx={{
        width: '100%',
        pb: '100%',
        position: 'relative',
        cursor: 'crosshair',
        borderRadius: 2,
        overflow: 'hidden',
        background: bgGradient,
        userSelect: 'none',
      }}
    >
      <Box sx={{
        position: 'absolute',
        width: 24, height: 24,
        border: '3px solid #fff',
        borderRadius: '50%',
        boxShadow: '0 0 0 1px rgba(0,0,0,0.3)',
        left: `calc(${hsv.s}% - 12px)`,
        top: `calc(100% - ${hsv.v}% - 12px)`,
        transform: 'translate(-50%, 50%)',
        pointerEvents: 'none',
        backgroundColor: `hsl(${hsv.h}, ${hsv.s}%, ${hsv.v}%)`,
      }} />
    </Box>
  )
}

// --- Hue Slider Background ---
function hueSliderBackground(value) {
  const stops = []
  for (let i = 0; i <= 100; i++) {
    stops.push(`hsl(${i * 3.6}, 100%, 50%)`)
  }
  return `linear-gradient(to right, ${stops.join(',')})`
}

// --- Main Color Picker ---
export default function ColorPicker() {
  const [hsv, setHsv] = useState({ h: 230, s: 70, v: 90 })
  const [hex, setHex] = useState('#5b6ae6')
  const [copied, setCopied] = useState(null)
  const [history, setHistory] = useState(() => {
    try {
      const saved = localStorage.getItem('colorHistory')
      return saved ? JSON.parse(saved) : []
    } catch { return [] }
  })

  const rgb = hsvToRgb(hsv.h, hsv.s, hsv.v)
  const currentHex = rgbToHex(rgb.r, rgb.g, rgb.b)

  useEffect(() => {
    setHex(currentHex.toUpperCase())
  }, [currentHex])

  useEffect(() => {
    try { localStorage.setItem('colorHistory', JSON.stringify(history)) } catch { /* ignore */ }
  }, [history])

  const updateHsv = useCallback((updates) => {
    setHsv(prev => {
      const next = { ...prev, ...updates }
      return { h: next.h, s: Math.max(0, Math.min(100, next.s)), v: Math.max(0, Math.min(100, next.v)) }
    })
  }, [])

  const handleCopy = useCallback(async (text) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(text)
      setTimeout(() => setCopied(null), 1500)
    } catch { /* fallback */
      const ta = document.createElement('textarea')
      ta.value = text; document.body.appendChild(ta); ta.select(); document.execCommand('copy')
      document.body.removeChild(ta)
      setCopied(text)
      setTimeout(() => setCopied(null), 1500)
    }
  }, [])

  const addToHistory = useCallback(() => {
    setHistory(prev => {
      const filtered = prev.filter(c => c !== currentHex)
      return [currentHex, ...filtered].slice(0, 12)
    })
  }, [currentHex])

  const handleHexChange = (e) => {
    const val = e.target.value
    setHex(val)
    if (/^#[0-9a-fA-F]{6}$/.test(val)) {
      const rgb = hexToRgb(val)
      if (rgb) {
        const hsvVal = rgbToHsv(rgb.r, rgb.g, rgb.b)
        setHsv(hsvVal)
      }
    }
  }

  const handleHexPaste = (e) => {
    const val = e.clipboardData.getData('text')
    if (/^#[0-9a-fA-F]{6}$/.test(val)) {
      const rgb = hexToRgb(val)
      if (rgb) {
        const hsvVal = rgbToHsv(rgb.r, rgb.g, rgb.b)
        setHsv(hsvVal)
        setHex(val.toUpperCase())
      }
    }
  }

  const lighten = (hex, amount) => {
    const rgb = hexToRgb(hex)
    if (!rgb) return hex
    return rgbToHex(
      Math.min(255, rgb.r + Math.round(amount * 2.55)),
      Math.min(255, rgb.g + Math.round(amount * 2.55)),
      Math.min(255, rgb.b + Math.round(amount * 2.55))
    )
  }

  const darken = (hex, amount) => {
    const rgb = hexToRgb(hex)
    if (!rgb) return hex
    return rgbToHex(
      Math.max(0, rgb.r - Math.round(amount * 2.55)),
      Math.max(0, rgb.g - Math.round(amount * 2.55)),
      Math.max(0, rgb.b - Math.round(amount * 2.55))
    )
  }

  const generatePalette = () => {
    const base = hsv
    const colors = []
    for (let i = 0; i < 5; i++) {
      colors.push(hsvToRgb(base.h, base.s, Math.max(10, base.v - i * 18)))
    }
    return colors
  }

  const palette = generatePalette()

  return (
    <Box>
      {/* Main Picker Card */}
      <Paper elevation={3} sx={{ p: 3, mb: 3, borderRadius: 3 }}>
        <Stack spacing={3}>
          {/* SV Picker + Hue Slider */}
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            <Box sx={{ flex: '1 1 280px', minWidth: 200 }}>
              <SVPicker hsv={hsv} onChange={updateHsv} />
            </Box>
            <Box sx={{ flex: '0 0 60px', minWidth: 50 }}>
              <Box sx={{
                position: 'relative',
                width: '100%',
                pb: '200%',
                borderRadius: 2,
                overflow: 'hidden',
                background: 'linear-gradient(to top, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000)',
              }}>
                <Box sx={{
                  position: 'absolute',
                  width: '100%',
                  height: 6,
                  background: '#fff',
                  borderRadius: 3,
                  boxShadow: '0 0 4px rgba(0,0,0,0.5)',
                  top: `calc(100% - ${hsv.h / 3.6}% - 3px)`,
                  transform: 'translateY(-50%)',
                  pointerEvents: 'none',
                }} />
              </Box>
            </Box>
          </Box>

          {/* Hue Slider */}
          <Slider
            value={hsv.h}
            onChange={(_, v) => updateHsv({ h: v })}
            sx={{
              mt: 1,
              height: 8,
              borderRadius: 4,
              background: hueSliderBackground(),
              '& .MuiSlider-thumb': {
                width: 20, height: 20,
                boxShadow: '0 2px 6px rgba(0,0,0,0.4)',
              },
              '& .MuiSlider-track': { height: 8, borderRadius: 4, border: 'none' },
              '& .MuiSlider-rail': { height: 8, borderRadius: 4, opacity: 0.3 },
            }}
          />

          {/* Color Preview */}
          <Box sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 2,
            p: 2,
            borderRadius: 2,
            bgcolor: 'background.paper',
          }}>
            <Box sx={{
              width: 64, height: 64,
              borderRadius: 2,
              bgcolor: currentHex,
              border: '1px solid rgba(0,0,0,0.1)',
              flexShrink: 0,
            }} />
            <Stack spacing={1} sx={{ flex: 1 }}>
              <TextField
                value={hex}
                onChange={handleHexChange}
                onKeyDown={(e) => { if (e.key === 'Enter') addToHistory() }}
                onFocus={(e) => e.target.select()}
                size="small"
                fullWidth
                slotProps={{
                  input: {
                    endAdornment: (
                      <Tooltip title={copied === hex ? 'Copied!' : 'Copy'}>
                        <IconButton size="small" onClick={() => handleCopy(hex)}>
                          {copied === hex ? <Check sx={{ color: '#4caf50' }} /> : <CopyIcon />}
                        </IconButton>
                      </Tooltip>
                    ),
                  },
                }}
              />
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                RGB: {rgb.r}, {rgb.g}, {rgb.b}
                {'  |  '}
                HSL: {Math.round(hsv.h)}°, {Math.round(hsv.s)}%, {Math.round(hsv.v * 100 / 255)}%
              </Typography>
            </Stack>
          </Box>
        </Stack>
      </Paper>

      {/* Palette */}
      <Paper elevation={2} sx={{ p: 3, mb: 3, borderRadius: 3 }}>
        <Typography variant="h6" sx={{ mb: 2, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 1 }}>
          <PaletteIcon />
          Monochromatic Palette
        </Typography>
        <Stack direction="row" spacing={1}>
          {palette.map((c, i) => {
            const hexVal = rgbToHex(c.r, c.g, c.b)
            return (
              <Box key={i} sx={{ flex: 1 }}>
                <Box
                  onClick={() => {
                    setHsv(rgbToHsv(c.r, c.g, c.b))
                    setHex(hexVal.toUpperCase())
                  }}
                  sx={{
                    width: '100%',
                    pb: '60%',
                    bgcolor: hexVal,
                    borderRadius: 2,
                    cursor: 'pointer',
                    border: '1px solid rgba(0,0,0,0.1)',
                  }}
                />
                <Typography
                  variant="caption"
                  align="center"
                  sx={{
                    display: 'block',
                    mt: 0.5,
                    color: 'text.secondary',
                    cursor: 'pointer',
                    userSelect: 'all',
                  }}
                  onClick={() => handleCopy(hexVal.toUpperCase())}
                >
                  {hexVal.toUpperCase()}
                </Typography>
              </Box>
            )
          })}
        </Stack>
        <Box sx={{ display: 'flex', gap: 1, mt: 2, flexWrap: 'wrap' }}>
          <Tooltip title="Copy lightest">
            <Chip
              label={rgbToHex(palette[0].r, palette[0].g, palette[0].b).toUpperCase()}
              onClick={() => handleCopy(rgbToHex(palette[0].r, palette[0].g, palette[0].b).toUpperCase())}
              sx={{
                bgcolor: rgbToHex(palette[0].r, palette[0].g, palette[0].b),
                color: palette[0].r + palette[0].g + palette[0].b > 382 ? '#000' : '#fff',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            />
          </Tooltip>
          <Tooltip title="Copy darkest">
            <Chip
              label={rgbToHex(palette[4].r, palette[4].g, palette[4].b).toUpperCase()}
              onClick={() => handleCopy(rgbToHex(palette[4].r, palette[4].g, palette[4].b).toUpperCase())}
              sx={{
                bgcolor: rgbToHex(palette[4].r, palette[4].g, palette[4].b),
                color: palette[4].r + palette[4].g + palette[4].b > 382 ? '#000' : '#fff',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            />
          </Tooltip>
          <Chip
            label="Save to History"
            onClick={addToHistory}
            sx={{ cursor: 'pointer', ml: 'auto' }}
          />
        </Box>
      </Paper>

      {/* History */}
      {history.length > 0 && (
        <Paper elevation={2} sx={{ p: 3, borderRadius: 3 }}>
          <Typography variant="h6" sx={{ mb: 2, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 1 }}>
            <ContrastIcon />
            Recent Colors
          </Typography>
          <Stack direction="row" spacing={1} flexWrap="wrap">
            {history.map((c, i) => (
              <Tooltip key={i} title={c}>
                <Chip
                  label={c.toUpperCase()}
                  onClick={() => {
                    const rgb = hexToRgb(c)
                    if (rgb) {
                      const hsvVal = rgbToHsv(rgb.r, rgb.g, rgb.b)
                      setHsv(hsvVal)
                      setHex(c.toUpperCase())
                    }
                  }}
                  sx={{
                    bgcolor: c,
                    color: c === '#000000' || c === '#1a1a1a' ? '#fff' : '#333',
                    cursor: 'pointer',
                    fontWeight: 600,
                    border: '1px solid rgba(0,0,0,0.15)',
                  }}
                />
              </Tooltip>
            ))}
          </Stack>
        </Paper>
      )}
    </Box>
  )
}
