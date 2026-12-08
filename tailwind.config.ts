import type { Config } from 'tailwindcss';
import { colors, fontSizes, radii, spacing } from './src/ui/theme';

export default {
  content: ['./src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors,
      spacing,
      borderRadius: radii,
      fontSize: fontSizes,
    },
  },
} satisfies Config;
