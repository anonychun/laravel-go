import inertia from "@inertiajs/vite"
import { svelte } from "@sveltejs/vite-plugin-svelte"
import tailwindcss from "@tailwindcss/vite"
import laravel from "laravel-vite-plugin"
import { defineConfig, lazyPlugins } from "vite-plus"

export default defineConfig({
  lint: {
    ignorePatterns: ["public/**", "bootstrap/ssr/**", "storage/**"],
    options: { denyWarnings: true, typeAware: true, typeCheck: true },
  },
  fmt: {
    svelte: true,
    sortTailwindcss: {
      stylesheet: "./resources/css/app.css",
    },
    tabWidth: 2,
    semi: false,
    ignorePatterns: ["resources/views/**"],
  },
  plugins: lazyPlugins(() => [
    laravel({
      input: ["resources/css/app.css", "resources/js/app.ts"],
      refresh: false,
      detectTls: false,
    }),
    inertia(),
    svelte(),
    tailwindcss(),
  ]),
  server: {
    host: "localhost",
    watch: { ignored: ["**/storage/**"] },
  },
})
