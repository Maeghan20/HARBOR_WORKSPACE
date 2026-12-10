/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      colors: {
        canvas: '#F8F9FB',
        surface: '#FFFFFF',
        rail: '#1E2533',
        sidebar: '#293244',
        'sidebar-hover': '#333D52',
        'sidebar-active': '#3C4861',
        secondary: '#F1F3F6',
        ink: '#252B36',
        muted: '#737D8C',
        accent: '#6879A8',
        'accent-hover': '#586999',
        border: '#E5E8ED',
        amber: {
          soft: '#FEF6E6',
          ink: '#9A6B16',
          border: '#F3DFB5',
        },
        danger: {
          soft: '#FDF0F0',
          ink: '#B53D3D',
          border: '#F2CACA',
        },
        success: {
          soft: '#EDF7F2',
          ink: '#2E7252',
          border: '#C6E6D6',
        },
      },
    },
  },
  plugins: [],
};
