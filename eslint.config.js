import js from '@eslint/js'
import hooks from 'eslint-plugin-react-hooks'
import tseslint from 'typescript-eslint'

export default tseslint.config(
  { ignores: ['dist', 'node_modules', '.runtime', 'artifacts', 'gsap-skills-main', 'ui-ux-pro-max-skill-main', '.agents'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  { files: ['tests/browser.mjs'], languageOptions: { globals: { process: 'readonly', window: 'readonly', document: 'readonly', console: 'readonly', HTMLCanvasElement: 'readonly' } } },
  {
    files: ['src/**/*.{ts,tsx}'],
    plugins: { 'react-hooks': hooks },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
    },
  },
)
