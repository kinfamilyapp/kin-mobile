import { Platform } from 'react-native'

export const colors = {
  green:      '#1D9E75',
  greenLight: '#E1F5EE',
  greenDark:  '#0F6E56',
  bg:         '#FAFAF9',
  surface:    '#FFFFFF',
  surface2:   '#F4F3F1',
  border:     'rgba(0,0,0,0.08)',
  borderStrong: 'rgba(0,0,0,0.14)',
  text:       '#1A1A1A',
  text2:      '#6B6B6B',
  text3:      '#A0A0A0',
  danger:     '#E24B4A',
  dangerLight:'#FCEBEB',
  amber:      '#EF9F27',
  amberLight: '#FAEEDA',
  blue:       '#378ADD',
  blueLight:  '#E6F1FB',

  // Member color palette
  members: [
    { color: '#1D9E75', bg: '#E1F5EE' },
    { color: '#378ADD', bg: '#E6F1FB' },
    { color: '#EF9F27', bg: '#FAEEDA' },
    { color: '#D85A30', bg: '#FAECE7' },
    { color: '#9B59B6', bg: '#F5EEF8' },
    { color: '#E91E63', bg: '#FCE4EC' },
  ],
}

export const spacing = {
  xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32,
}

export const radius = {
  sm: 8, md: 12, lg: 16, xl: 24, full: 999,
}

export const typography = {
  serif:    Platform.select({ ios: 'Georgia', android: 'serif', default: 'serif' }),
  sans:     Platform.select({ ios: 'System',  android: 'Roboto', default: 'sans-serif' }),
  sizes: {
    xs: 11, sm: 12, base: 14, md: 15, lg: 17, xl: 20, xxl: 26, hero: 32,
  },
  weights: {
    regular: '400', medium: '500', semibold: '600', bold: '700',
  },
}

export const shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
}
