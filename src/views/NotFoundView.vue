<template>
  <div class="min-h-screen flex flex-col bg-white">
    <main class="flex-grow flex flex-col justify-center max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8">
      <div class="py-16">
        <div class="text-center">
          <p class="text-sm font-semibold text-indigo-600 uppercase tracking-wide">
            Error 404
          </p>
          <h1 class="mt-2 text-4xl font-extrabold text-gray-900 tracking-tight sm:text-5xl">
            Página no encontrada
          </h1>
          <p class="mt-2 text-base text-gray-500">
            Lo sentimos, no pudimos encontrar la página que estás buscando.
          </p>
          <div class="mt-6">
            <router-link
              to="/"
              class="text-base font-medium text-indigo-600 hover:text-indigo-500"
            >
              Volver al inicio<span aria-hidden="true"> →</span>
            </router-link>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
</script>