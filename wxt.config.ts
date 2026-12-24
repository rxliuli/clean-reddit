import { defineConfig, type UserManifest } from 'wxt'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  modules: ['@wxt-dev/module-react', '@extport/wxt'],
  extport: {
    extension: 'ext_Pj0Z0duLCICS6suMsTXN',
    safari: {
      appCategory: 'public.app-category.productivity',
      bundleIdentifier: 'com.rxliuli.clean-reddit',
      developmentTeam: 'N2X78TUUFG',
      issuerId: '48f39427-c063-4e33-98d2-31de80aad0be',
      keyId: '8N27UWG9RG',
    },
    // Daily anonymous usage ping + the Firefox data-collection declaration,
    // both injected by @extport/wxt — nothing in source. See the module docs.
    analytics: true,
  },
  vite: () => ({
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        '@': __dirname,
      },
    },
  }),
  manifestVersion: 3,
  manifest: (env) => {
    const manifest: UserManifest = {
      name: 'Clean for Reddit',
      description: 'Remove clutter and distractions from Reddit',
      permissions: ['storage'],
      author: {
        email: 'rxliuli@gmail.com',
      },
      action: {
        default_title: 'Clean for Reddit',
        default_icon: {
          '16': 'icon/16.png',
          '32': 'icon/32.png',
          '48': 'icon/48.png',
          '96': 'icon/96.png',
          '128': 'icon/128.png',
        },
      },
      homepage_url: 'https://rxliuli.com/project/clean-reddit',
    }
    if (env.browser === 'firefox') {
      manifest.browser_specific_settings = {
        gecko: {
          id: 'clean-reddit@rxliuli.com',
          // https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/manifest.json/browser_specific_settings#data_collection_permissions
          data_collection_permissions: {
            required: ['none'],
          },
        },
        // Empty = compatible with Firefox for Android at AMO's default
        // minimum — compatibility is a property of the build, not a
        // submission-time checkbox.
        gecko_android: {},
      }
      // https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/manifest.json/author
      // @ts-expect-error
      manifest.author = 'rxliuli'
    } else if (env.browser === 'safari') {
      manifest.name = 'CleanSub'
      manifest.description = 'Remove clutter and distractions from your feed'
      manifest.homepage_url = 'https://store.rxliuli.com/support/'
      manifest.icons = {
        '16': 'icon/safari/16.png',
        '32': 'icon/safari/32.png',
        '48': 'icon/safari/48.png',
        '96': 'icon/safari/96.png',
        '128': 'icon/safari/128.png',
      }
      manifest.action!.default_title = 'CleanSub'
      manifest.action!.default_icon = manifest.icons
    }
    return manifest
  },
  hooks: {
    'build:manifestGenerated': (wxt, manifest) => {
      if (wxt.config.browser === 'safari' && manifest.action) {
        manifest.action.default_title = 'CleanSub'
      }
    },
  },
  webExt: {
    disabled: true,
  },
})
