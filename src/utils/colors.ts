// Color palette for Pet World App
export const colors = {
  // Primary colors
  primary: '#FF6B9D',
  primaryLight: '#FFB3D9',
  primaryDark: '#E63384',

  // Secondary colors
  secondary: '#4ECDC4',
  secondaryLight: '#7FE5E0',
  secondaryDark: '#2BB3AA',

  // Accent colors
  accent: '#FFE66D',
  accentLight: '#FFF4B3',
  accentDark: '#FFC933',

  // Status colors
  success: '#4CAF50',
  successLight: '#A5D6A7',
  successDark: '#2E7D32',

  warning: '#FF9800',
  warningLight: '#FFB74D',
  warningDark: '#E65100',

  error: '#F44336',
  errorLight: '#EF9A9A',
  errorDark: '#C62828',

  info: '#2196F3',
  infoLight: '#64B5F6',
  infoDark: '#1565C0',

  // Neutral colors
  white: '#FFFFFF',
  black: '#000000',
  gray50: '#FAFAFA',
  gray100: '#F5F5F5',
  gray200: '#EEEEEE',
  gray300: '#E0E0E0',
  gray400: '#BDBDBD',
  gray500: '#9E9E9E',
  gray600: '#757575',
  gray700: '#616161',
  gray800: '#424242',
  gray900: '#212121',

  // Semantic colors
  background: '#FAFAFA',
  surface: '#FFFFFF',
  text: '#212121',
  textSecondary: '#757575',
  textTertiary: '#BDBDBD',
  border: '#E0E0E0',
  divider: '#EEEEEE',

  // Pet-specific colors
  dog: '#D4A574',
  cat: '#F4A460',
  bird: '#FFB347',
  rabbit: '#DDA0DD',

  // Gradient colors (for backgrounds)
  gradientStart: '#FF6B9D',
  gradientEnd: '#4ECDC4',

  // Transparency
  transparent: 'transparent',
  overlay: 'rgba(0, 0, 0, 0.5)',
  lightOverlay: 'rgba(0, 0, 0, 0.2)',
};

// Color utilities
export const getStatusColor = (status: 'pending' | 'completed' | 'overdue') => {
  switch (status) {
    case 'completed':
      return colors.success;
    case 'overdue':
      return colors.error;
    case 'pending':
    default:
      return colors.warning;
  }
};

export const getPetTypeColor = (type: string) => {
  switch (type.toLowerCase()) {
    case 'dog':
      return colors.dog;
    case 'cat':
      return colors.cat;
    case 'bird':
      return colors.bird;
    case 'rabbit':
      return colors.rabbit;
    default:
      return colors.primary;
  }
};

export const getOpacity = (color: string, opacity: number) => {
  return `${color}${Math.round(opacity * 255).toString(16).padStart(2, '0')}`;
};
