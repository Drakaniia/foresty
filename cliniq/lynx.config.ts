import { defineConfig } from '@lynx-js/rspeedy'

import { pluginQRCode } from '@lynx-js/qrcode-rsbuild-plugin'
import { pluginReactLynx } from '@lynx-js/react-rsbuild-plugin'
import { pluginTypeCheck } from '@rsbuild/plugin-type-check'

export default defineConfig({
  server: {
    host: '0.0.0.0',
  },
  plugins: [
    pluginQRCode({
      schema() {
        // We use `?fullscreen=true` to open the page in LynxExplorer in full screen mode
        return `${process.env.PUBLIC_URL}/main.lynx.bundle?fullscreen=true`
      },
    }),
    pluginReactLynx(),
    pluginTypeCheck(),
  ],
})
