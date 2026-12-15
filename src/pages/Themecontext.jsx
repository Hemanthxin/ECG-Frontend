import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export const THEMES = {
  light: {
    key: 'light',
    // Page / layout
    pageBg:      '#F5F5F5',
    sidebarBg:   '#FFFFFF',
    sidebarBorder:'#E4E6F0',
    // Cards
    cardBg:      '#FFFFFF',
    cardBorder:  '#E4E6F0',
    cardShadow:  '0 1px 3px rgba(9,22,80,0.08)',
    // Text
    textPrimary: '#000000',
    textSecondary:'#333333',
    textMuted:   '#626262',
    // Inputs
    inputBg:     '#FAFAFA',
    inputBorder: '#D9DCEA',
    inputText:   '#000000',
    // Nav
    navActive:   '#ECEEFC',
    navActiveTxt:'#00226D',
    navHover:    '#F5F5F5',
    navTxt:      '#626262',
    // Accent
    accent:      '#00226D',
    accentHover: '#091650',
    accentText:  '#FFFFFF',
    // Divider
    divider:     '#EDEDED',
    // Badge / tag
    badgeBg:     '#ECEEFC',
    badgeTxt:    '#00226D',
    badgeBorder: '#C6CDF7',
    // Stat card accent
    statVal:     '#00226D',
    // Table
    tableHdr:    '#F9FAFA',
    tableRow:    '#FFFFFF',
    tableRowHov: '#F9FAFA',
    tableDiv:    '#EDEDED',
    // Modal backdrop
    modalBack:   'rgba(9,22,80,0.45)',
    // Section heading line
    headingLine: '#E4E6F0',
  },
  dark: {
    key: 'dark',
    pageBg:      '#060F38',
    sidebarBg:   '#060F38',
    sidebarBorder:'#1B2766',
    cardBg:      '#091650',
    cardBorder:  '#2A3A85',
    cardShadow:  '0 1px 3px rgba(0,0,0,0.3)',
    textPrimary: '#FFFFFF',
    textSecondary:'#D5D9F0',
    textMuted:   '#A0A8D0',
    inputBg:     '#060F38',
    inputBorder: '#2A3A85',
    inputText:   '#FFFFFF',
    navActive:   '#1B2766',
    navActiveTxt:'#C6CDF7',
    navHover:    '#091650',
    navTxt:      '#B5BCE0',
    accent:      '#6074E6',
    accentHover: '#4A5ED0',
    accentText:  '#FFFFFF',
    divider:     '#1B2766',
    badgeBg:     '#1B2766',
    badgeTxt:    '#C6CDF7',
    badgeBorder: '#2A3A85',
    statVal:     '#A5B0F2',
    tableHdr:    '#0F1D5E',
    tableRow:    '#091650',
    tableRowHov: '#12226B',
    tableDiv:    '#2A3A85',
    modalBack:   'rgba(0,0,0,0.7)',
    headingLine: '#2A3A85',
  },
  neon: {
    key: 'neon',
    pageBg:      '#02061F',
    sidebarBg:   '#02061F',
    sidebarBorder:'#141F57',
    cardBg:      '#070E33',
    cardBorder:  '#1B2766',
    cardShadow:  '0 0 20px rgba(96,116,230,0.14)',
    textPrimary: '#FFFFFF',
    textSecondary:'#C6CDF7',
    textMuted:   '#8F98C4',
    inputBg:     '#040A28',
    inputBorder: '#1B2766',
    inputText:   '#FFFFFF',
    navActive:   '#141F57',
    navActiveTxt:'#A5B0F2',
    navHover:    '#070E33',
    navTxt:      '#8F98C4',
    accent:      '#6074E6',
    accentHover: '#4A5ED0',
    accentText:  '#FFFFFF',
    divider:     '#141F57',
    badgeBg:     '#141F57',
    badgeTxt:    '#A5B0F2',
    badgeBorder: '#2A3A85',
    statVal:     '#A5B0F2',
    tableHdr:    '#070E33',
    tableRow:    '#070E33',
    tableRowHov: '#0C1645',
    tableDiv:    '#1B2766',
    modalBack:   'rgba(0,0,0,0.85)',
    headingLine: '#1B2766',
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

  // Inject global CSS on theme change
  useEffect(() => {
    const t = theme;
    let styleEl = document.getElementById('ecg-theme-style');
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'ecg-theme-style';
      document.head.appendChild(styleEl);
    }
    styleEl.textContent = `
      body { background: ${t.pageBg} !important; }
      :root {
        --page-bg: ${t.pageBg};
        --sidebar-bg: ${t.sidebarBg};
        --card-bg: ${t.cardBg};
        --card-border: ${t.cardBorder};
        --text-primary: ${t.textPrimary};
        --text-muted: ${t.textMuted};
        --accent: ${t.accent};
        --input-bg: ${t.inputBg};
        --input-border: ${t.inputBorder};
        --divider: ${t.divider};
      }
    `;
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