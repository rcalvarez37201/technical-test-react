import type { CapacitorConfig } from '@capacitor/cli'

// Wraps the production build (dist/) in a native Android shell.
// The android/ project is generated in CI (see .github/workflows/android.yml), not committed.
const config: CapacitorConfig = {
  appId: 'io.github.rcalvarez37201.postsexplorer',
  appName: 'Posts Explorer',
  webDir: 'dist',
}

export default config
