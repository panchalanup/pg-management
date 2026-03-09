// Modern & Professional Color Palette for PG Management System
export const colors = {
  primary: {
    main: '#6366f1', // Indigo-500 - Modern, professional
    light: '#818cf8', // Indigo-400
    dark: '#4f46e5', // Indigo-600
    gradient: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
    gradientHover: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
  },
  secondary: {
    main: '#f59e0b', // Amber-500
    light: '#fbbf24', // Amber-400
    dark: '#d97706', // Amber-600
    gradient: 'linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)',
  },
  success: {
    main: '#10b981', // Emerald-500
    light: '#34d399', // Emerald-400
    dark: '#059669', // Emerald-600
    gradient: 'linear-gradient(135deg, #10b981 0%, #06b6d4 100%)',
  },
  warning: {
    main: '#f59e0b', // Amber-500
    light: '#fbbf24', // Amber-400
    dark: '#d97706', // Amber-600
  },
  error: {
    main: '#ef4444', // Red-500
    light: '#f87171', // Red-400
    dark: '#dc2626', // Red-600
  },
  info: {
    main: '#3b82f6', // Blue-500
    light: '#60a5fa', // Blue-400
    dark: '#2563eb', // Blue-600
  },
  grey: {
    50: '#f9fafb',
    100: '#f3f4f6',
    200: '#e5e7eb',
    300: '#d1d5db',
    400: '#9ca3af',
    500: '#6b7280',
    600: '#4b5563',
    700: '#374151',
    800: '#1f2937',
    900: '#111827',
  },
  slate: {
    50: '#f8fafc',
    100: '#f1f5f9',
    200: '#e2e8f0',
    300: '#cbd5e1',
    400: '#94a3b8',
    500: '#64748b',
    600: '#475569',
    700: '#334155',
    800: '#1e293b',
    900: '#0f172a',
  },
  background: {
    default: '#f9fafb', // Lighter, more modern
    paper: '#ffffff',
    paperElevated: '#ffffff',
    gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    sidebarGradient: 'linear-gradient(180deg, #1e293b 0%, #0f172a 100%)',
    headerGradient: 'linear-gradient(90deg, rgba(255,255,255,0.98) 0%, rgba(255,255,255,0.95) 100%)',
  },
};

export const statusColors = {
  available: colors.success.main,
  occupied: colors.error.main,
  maintenance: colors.warning.main,
  active: colors.success.main,
  inactive: colors.grey[400],
};

export const chartColors = [
  '#6366f1', // Indigo
  '#8b5cf6', // Violet
  '#ec4899', // Pink
  '#f59e0b', // Amber
  '#10b981', // Emerald
  '#06b6d4', // Cyan
  '#3b82f6', // Blue
  '#ef4444', // Red
];

// Semantic colors for modern UI
export const semantic = {
  border: {
    light: colors.grey[200],
    medium: colors.grey[300],
    dark: colors.grey[400],
  },
  hover: {
    light: 'rgba(99, 102, 241, 0.04)',
    medium: 'rgba(99, 102, 241, 0.08)',
    strong: 'rgba(99, 102, 241, 0.12)',
  },
  shadow: {
    sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
    base: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px -1px rgba(0, 0, 0, 0.1)',
    md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)',
    lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1)',
    xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
    colored: '0 10px 25px -5px rgba(99, 102, 241, 0.3)',
  },
};
