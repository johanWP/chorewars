const { defineConfig, globalIgnores } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const eslintPluginPrettierRecommended = require('eslint-plugin-prettier/recommended');

module.exports = defineConfig([
  globalIgnores([
    'dist/*',
    '.expo/*',
    'ios/*',
    'android/*',
    // Spec Kit, specs and Claude files are not app code.
    'specs/*',
    '.specify/*',
    '.claude/*',
    // Edge Functions are Deno code with their own tooling (added in Phase 2).
    'supabase/functions/*',
  ]),
  expoConfig,
  eslintPluginPrettierRecommended,
]);
