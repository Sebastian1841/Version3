<template>
  <div class="min-h-screen bg-gray-100 flex flex-col">
    <!-- Cabecera -->
    <header class="bg-blue-700 text-white p-4 shadow-md flex items-center justify-center">
      <h1 class="text-2xl font-bold">🚀 Plataforma de Procesamiento de Datos</h1>
    </header>

    <!-- Contenido principal -->
    <main class="flex-grow container mx-auto p-6">
      <slot />
    </main>

    <!-- Footer -->
    <footer class="bg-gray-200 text-center p-4 text-sm text-gray-600">
      © 2025 Plataforma de Datos | Sinergy Group
    </footer>
  </div>
</template>

<script>
export default {
  name: 'Layout'
};
</script>

<style scoped>
</style>