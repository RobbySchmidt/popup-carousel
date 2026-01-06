import tailwindcss from "@tailwindcss/vite";

export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: false },
  css: ['./assets/css/main.css'],

  vite: {
    plugins: [
      tailwindcss(),
    ],
  },

  app: {
    pageTransition: {
      name: 'page',
      mode: 'out-in', // default
      appear: true,
    },
    layoutTransition: { 
      name: 'layout', 
      mode: 'out-in' 
    ,}
  },

  modules: ["@nuxt/image", "@pinia/nuxt"],

  image: {
    // Options
  }
});