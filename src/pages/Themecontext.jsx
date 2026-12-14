import React, { createContext, useContext, useState, useLayoutEffect } from 'react';

const ThemeContext = createContext();

export const THEMES = {
  light: {
    key: 'light',
    pageBg:        '#F5F6F8',
    sidebarBg:     '#FFFFFF',
    sidebarBorder: '#DEE3E8',
    cardBg:        '#FFFFFF',
    cardBorder:    '#DEE3E8',
    cardShadow:    'none',
    textPrimary:   '#18242F',
    textSecondary: '#3D4B59',
    textMuted:     '#5C6A78',
    inputBg:       '#FFFFFF',
    inputBorder:   '#C3CCD5',
    inputText:     '#18242F',
    controlBorder: '#7F8B97',
    navActive:     '#E9F0F8',
    navActiveTxt:  '#164A7E',
    navHover:      '#F0F2F5',
    navTxt:        '#3D4B59',
    accent:        '#185A96',
    accentHover:   '#134A7D',
    accentText:    '#FFFFFF',
    divider:       '#E6EAEE',
    badgeBg:       '#E9F4EE',
    badgeTxt:      '#1E6B45',
    badgeBorder:   '#BFDDCC',
    statVal:       '#18242F',
    tableHdr:      '#FAFBFC',
    tableRow:      '#FFFFFF',
    tableRowHov:   '#F5F8FB',
    tableDiv:      '#E6EAEE',
    modalBack:     'rgba(16,28,40,0.5)',
    headingLine:   '#E6EAEE',
    danger:        '#B3261E',
    dangerBg:      '#FCEEED',
    dangerBorder:  '#F0C4C1',
    onDanger:      '#FFFFFF',
    success:       '#1E6B45',
    successBg:     '#E9F4EE',
    successBorder: '#BFDDCC',
    warn:          '#7A4E08',
    warnBg:        '#FDF3E0',
    warnBorder:    '#EFD9AC',
  },
  dark: {
    key: 'dark',
    pageBg:        '#11171E',
    sidebarBg:     '#161E27',
    sidebarBorder: '#2A3644',
    cardBg:        '#18212B',
    cardBorder:    '#2A3644',
    cardShadow:    'none',
    textPrimary:   '#E6ECF2',
    textSecondary: '#BCC7D2',
    textMuted:     '#8F9DAB',
    inputBg:       '#121A22',
    inputBorder:   '#3A4858',
    inputText:     '#E6ECF2',
    controlBorder: '#66788C',
    navActive:     '#1F3147',
    navActiveTxt:  '#A9CDF2',
    navHover:      '#1E2833',
    navTxt:        '#BCC7D2',
    accent:        '#6FAEE8',
    accentHover:   '#8CC0EF',
    accentText:    '#0B1622',
    divider:       '#26313D',
    badgeBg:       '#13291F',
    badgeTxt:      '#7FD1A6',
    badgeBorder:   '#2A5942',
    statVal:       '#E6ECF2',
    tableHdr:      '#1B2530',
    tableRow:      '#18212B',
    tableRowHov:   '#1E2934',
    tableDiv:      '#26313D',
    modalBack:     'rgba(0,0,0,0.65)',
    headingLine:   '#26313D',
    danger:        '#F28B82',
    dangerBg:      '#35191A',
    dangerBorder:  '#6B2E2C',
    onDanger:      '#21090A',
    success:       '#7FD1A6',
    successBg:     '#13291F',
    successBorder: '#2A5942',
    warn:          '#E9C46A',
    warnBg:        '#2E2614',
    warnBorder:    '#5C4B22',
  },
  neon: {
    key: 'neon',
    pageBg:        '#000000',
    sidebarBg:     '#050807',
    sidebarBorder: '#1D2A27',
    cardBg:        '#0A0F0E',
    cardBorder:    '#1D2A27',
    cardShadow:    'none',
    textPrimary:   '#E4F2EE',
    textSecondary: '#B3C9C2',
    textMuted:     '#85A099',
    inputBg:       '#050908',
    inputBorder:   '#2C3F3A',
    inputText:     '#E4F2EE',
    controlBorder: '#56736B',
    navActive:     '#0E241E',
    navActiveTxt:  '#3EDFAE',
    navHover:      '#0F1816',
    navTxt:        '#B3C9C2',
    accent:        '#3EDFAE',
    accentHover:   '#6AEAC3',
    accentText:    '#00140E',
    divider:       '#17221F',
    badgeBg:       '#0B221B',
    badgeTxt:      '#3EDFAE',
    badgeBorder:   '#1F5243',
    statVal:       '#E4F2EE',
    tableHdr:      '#0C1311',
    tableRow:      '#0A0F0E',
    tableRowHov:   '#0F1816',
    tableDiv:      '#17221F',
    modalBack:     'rgba(0,0,0,0.8)',
    headingLine:   '#17221F',
    danger:        '#FF8A80',
    dangerBg:      '#2B1213',
    dangerBorder:  '#63302E',
    onDanger:      '#1F0807',
    success:       '#3EDFAE',
    successBg:     '#0B221B',
    successBorder: '#1F5243',
    warn:          '#F0CC6B',
    warnBg:        '#2A2310',
    warnBorder:    '#574818',
  },
};

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('ecg-theme') || 'light';
    return THEMES[saved] || THEMES.light;
  });

  const applyTheme = (key) => {
    const t = THEMES[key] || THEMES.light;
    setTheme(t);
    localStorage.setItem('ecg-theme', key);
  };

  // Publish the active theme as CSS variables (used by ui.css)
  useLayoutEffect(() => {
    const root = document.documentElement;
    Object.entries(theme).forEach(([name, value]) => {
      if (name !== 'key') root.style.setProperty(`--c-${name}`, value);
    });
    root.style.colorScheme = theme.key === 'light' ? 'light' : 'dark';
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, applyTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}