export interface ThemeColors {
  bg: string;
  paper: string;
  paperStrong: string;
  surfaceMuted: string;
  surfaceMint: string;
  ink: string;
  inkSoft: string;
  brand: string;
  brandStrong: string;
  emerald: string;
  warning: string;
  danger: string;
  line: string;
  lineStrong: string;
  cardShadow: {
    shadowColor: string;
    shadowOffset: { width: number; height: number };
    shadowOpacity: number;
    shadowRadius: number;
    elevation: number;
  };
}

export const lightColors: ThemeColors = {
  bg: '#F8F5ED',
  paper: '#FFFFFF',
  paperStrong: '#FFFDFB',
  surfaceMuted: '#EEF3EF',
  surfaceMint: '#DCECE7',
  ink: '#13263F',
  inkSoft: '#5B6A7D',
  brand: '#0F7B71',
  brandStrong: '#0B645B',
  emerald: '#157B63',
  warning: '#CE9844',
  danger: '#C76D58',
  line: 'rgba(92, 113, 132, 0.18)',
  lineStrong: 'rgba(44, 62, 80, 0.22)',
  cardShadow: {
    shadowColor: '#101C2D',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 18,
    elevation: 3,
  },
};

export const darkColors: ThemeColors = {
  bg: '#111418',
  paper: '#1A1E24',
  paperStrong: '#171B20',
  surfaceMuted: '#1E242A',
  surfaceMint: '#17322A',
  ink: '#F0F3F5',
  inkSoft: '#9BA6B5',
  brand: '#29B8A8',
  brandStrong: '#1A9688',
  emerald: '#24A185',
  warning: '#D99A38',
  danger: '#E2634D',
  line: 'rgba(255, 255, 255, 0.12)',
  lineStrong: 'rgba(255, 255, 255, 0.22)',
  cardShadow: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 20,
    elevation: 4,
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
} as const;

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  full: 9999,
} as const;
