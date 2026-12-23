import { defineConfig } from "vite"
import { resolve } from "node:path"

export default defineConfig({
  build: {
    rolldownOptions: {
      input: {
        home: resolve(import.meta.dirname, "index.html"),
        about: resolve(import.meta.dirname, "about.html"),
        privacy: resolve(import.meta.dirname, "privacy.html"),
        terms: resolve(import.meta.dirname, "terms.html"),
        refund: resolve(import.meta.dirname, "refund.html"),
        contact: resolve(import.meta.dirname, "contact.html")
      }
    }
  }
})
