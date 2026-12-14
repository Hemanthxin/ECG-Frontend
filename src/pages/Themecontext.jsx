import React, { createContext, useContext, useState, useLayoutEffect } from 'react';

const ThemeContext = createContext();

export const THEMES = {
  light: {
    key: 'light',
    pageBg:        '#EEFAF9',
    sidebarBg:     '#102D34',
    sidebarBorder: '#102D34',
    cardBg:        '#FFFFFF',
    cardBorder:    '#DCEDEC',
    cardShadow:    '0 6px 20px -8px rgba(16,72,80,0.16)',
    textPrimary:   '#0F1B1D',
    textSecondary: '#344649',
    textMuted:     '#57696B',
    inputBg:       '#FFFFFF',
    inputBorder:   '#C2DAD8',
    inputText:     '#0F1B1D',
    controlBorder: '#6E8C8B',
    navActive:     'rgba(255,255,255,0.13)',
    navActiveTxt:  '#FFFFFF',
    navHover:      'rgba(255,255,255,0.07)',
    navTxt:        '#C5DCDA',
    accent:        '#12797F',
    accentHover:   '#0D5F64',
    accentText:    '#FFFFFF',
    divider:       '#E2F0EF',
    badgeBg:       '#E9F4EE',
    badgeTxt:      '#1E6B45',
    badgeBorder:   '#BFDDCC',
    statVal:       '#18242F',
    tableHdr:      '#F7FCFC',
    tableRow:      '#FFFFFF',
    tableRowHov:   '#F1FAF9',
    tableDiv:      '#E2F0EF',
    modalBack:     'rgba(16,28,40,0.5)',
    headingLine:   '#E2F0EF',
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
    bannerBg:      '#16446C',
    bannerTxt:     '#FFFFFF',
    bannerSub:     '#DDEDF1',
    signal:        '#6FD0B4',
    onSignal:      '#06231D',
    sidebarEnd:    '#1D473F',
    heroMid:       '#2C727B',
    heroTo:        '#4EB49B',
  },
  dark: {
    key: 'dark',
    pageBg:        '#0B1618',
    sidebarBg:     '#0A1C21',
    sidebarBorder: '#1C353A',
    cardBg:        '#122225',
    cardBorder:    '#21383C',
    cardShadow:    '0 10px 28px -16px rgba(0,0,0,0.8)',
    textPrimary:   '#E6ECF2',
    textSecondary: '#BCC7D2',
    textMuted:     '#8F9DAB',
    inputBg:       '#0E1C1F',
    inputBorder:   '#3A4858',
    inputText:     '#E6ECF2',
    controlBorder: '#5F8486',
    navActive:     'rgba(255,255,255,0.11)',
    navActiveTxt:  '#FFFFFF',
    navHover:      'rgba(255,255,255,0.06)',
    navTxt:        '#B5CCCB',
    accent:        '#55C6CA',
    accentHover:   '#7AD4D7',
    accentText:    '#062224',
    divider:       '#1E3438',
    badgeBg:       '#13291F',
    badgeTxt:      '#7FD1A6',
    badgeBorder:   '#2A5942',
    statVal:       '#E6ECF2',
    tableHdr:      '#152A2D',
    tableRow:      '#122225',
    tableRowHov:   '#172D31',
    tableDiv:      '#1E3438',
    modalBack:     'rgba(0,0,0,0.65)',
    headingLine:   '#1E3438',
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
    bannerBg:      '#122F4B',
    bannerTxt:     '#FFFFFF',
    bannerSub:     '#B7C7DA',
    signal:        '#6FD0B4',
    onSignal:      '#06231D',
    sidebarEnd:    '#12302A',
    heroMid:       '#1D525A',
    heroTo:        '#2F7A69',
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
    navActive:     'rgba(62,223,174,0.14)',
    navActiveTxt:  '#FFFFFF',
    navHover:      'rgba(255,255,255,0.05)',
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
    bannerBg:      '#04110E',
    bannerTxt:     '#FFFFFF',
    bannerSub:     '#B3C9C2',
    signal:        '#3EDFAE',
    onSignal:      '#00140E',
    sidebarEnd:    '#0A1712',
    heroMid:       '#0A2A22',
    heroTo:        '#0F4436',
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