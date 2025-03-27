// src/utils/constants/theme.js

export const COLORS = {
    // Primary colors
    primary: '#2E5BFF',
    primaryLight: '#829BFF',
    primaryDark: '#0031CA',
    
    // Secondary colors
    secondary: '#FF6B6B',
    secondaryLight: '#FF9E9E',
    secondaryDark: '#CA3A3A',
    
    // Neutrals
    white: '#FFFFFF',
    offWhite: '#F5F5F5',
    lightGray: '#E0E0E0',
    gray: '#BDBDBD',
    darkGray: '#757575',
    black: '#333333',
    
    // Status colors
    success: '#4CAF50',
    warning: '#FFC107',
    danger: '#F44336',
    info: '#2196F3',
    
    // Severity levels (for damage assessment)
    minorDamage: '#A5D6A7',   // Light green
    moderateDamage: '#FFF176', // Light yellow
    severeDamage: '#FF8A65',   // Light orange
    destroyed: '#EF5350',      // Light red
    
    // UI specific
    background: '#FAFBFC',
    card: '#FFFFFF',
    border: '#EEEEEE',
    disabled: '#BDBDBD',
    placeholder: '#9E9E9E'
  };
  
  export const SIZES = {
    // Global sizes
    base: 8,
    font: 14,
    radius: 8,
    padding: 16,
    margin: 16,
    
    // Font sizes
    largeTitle: 32,
    h1: 28,
    h2: 24,
    h3: 20,
    h4: 18,
    h5: 16,
    body1: 16,
    body2: 14,
    body3: 12,
    small: 10
  };
  
  export const FONTS = {
    largeTitle: { fontSize: SIZES.largeTitle, fontWeight: 'bold' },
    h1: { fontSize: SIZES.h1, fontWeight: 'bold' },
    h2: { fontSize: SIZES.h2, fontWeight: 'bold' },
    h3: { fontSize: SIZES.h3, fontWeight: 'bold' },
    h4: { fontSize: SIZES.h4, fontWeight: 'bold' },
    h5: { fontSize: SIZES.h5, fontWeight: 'bold' },
    body1: { fontSize: SIZES.body1 },
    body2: { fontSize: SIZES.body2 },
    body3: { fontSize: SIZES.body3 },
    small: { fontSize: SIZES.small }
  };
  
  export const SHADOWS = {
    light: {
      shadowColor: COLORS.black,
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.1,
      shadowRadius: 3,
      elevation: 1,
    },
    medium: {
      shadowColor: COLORS.black,
      shadowOffset: {
        width: 0,
        height: 4,
      },
      shadowOpacity: 0.1,
      shadowRadius: 5,
      elevation: 3,
    },
    dark: {
      shadowColor: COLORS.black,
      shadowOffset: {
        width: 0,
        height: 6,
      },
      shadowOpacity: 0.15,
      shadowRadius: 7,
      elevation: 5,
    },
  };
  
  const appTheme = { COLORS, SIZES, FONTS, SHADOWS };
  
  export default appTheme;