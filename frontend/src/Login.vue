<template>
    <div class="min-h-screen flex items-center justify-center bg-gradient-to-r from-blue-500 to-indigo-600 px-4">
      <div class="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md">
        <h2 class="text-3xl font-bold text-gray-800 mb-6 text-center">🔒 Iniciar Sesión</h2>
        <form @submit.prevent="login" class="space-y-4">
          <div>
            <label class="block text-gray-700 mb-1">Usuario</label>
            <div class="flex items-center border rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-blue-500">
              <svg class="w-5 h-5 mx-3 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 2a4 4 0 014 4v1h1a3 3 0 013 3v1a3 3 0 01-3 3h-1v1a4 4 0 11-8 0v-1H6a3 3 0 01-3-3v-1a3 3 0 013-3h1V6a4 4 0 014-4z"/>
              </svg>
              <input
                v-model="username"
                type="text"
                placeholder="Usuario"
                class="flex-1 p-3 focus:outline-none"
              />
            </div>
          </div>
  
          <div>
            <label class="block text-gray-700 mb-1">Contraseña</label>
            <div class="flex items-center border rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-blue-500">
              <svg class="w-5 h-5 mx-3 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M5 9V7a5 5 0 1110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm2-2a3 3 0 016 0v2H7V7z" clip-rule="evenodd"/>
              </svg>
              <input
                :type="showPassword ? 'text' : 'password'"
                v-model="password"
                placeholder="Contraseña"
                class="flex-1 p-3 focus:outline-none"
              />
              <button type="button" @click="showPassword = !showPassword" class="px-3 focus:outline-none">
                <svg v-if="showPassword" class="w-5 h-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M3.172 3.172a4 4 0 015.656 0L10 4.343l1.172-1.171a4 4 0 015.656 5.656L15.657 10l1.171 1.172a4 4 0 01-5.656 5.656L10 15.657l-1.172 1.171a4 4 0 01-5.656-5.656L4.343 10l-1.171-1.172a4 4 0 010-5.656z"/>
                </svg>
                <svg v-else class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M13.875 18.825A10.05 10.05 0 0112 19c-5.523 0-10-4.477-10-10 0-1.053.17-2.066.487-3M3.6 3.6l16.8 16.8"/>
                </svg>
              </button>
            </div>
          </div>
  
          <button
            type="submit"
            :disabled="!username || !password || loading"
            class="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-semibold disabled:opacity-50 flex justify-center items-center"
          >
            <svg v-if="loading" class="animate-spin h-5 w-5 mr-2 text-white" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
            </svg>
            {{ loading ? 'Entrando...' : 'Iniciar Sesión' }}
          </button>
  
          <p v-if="error" class="mt-4 text-red-500 text-center">{{ error }}</p>
        </form>
      </div>
    </div>
  </template>
  
  <script>
  export default {
    name: 'Login',
    data() {
      return {
        username: '',
        password: '',
        showPassword: false,
        loading: false,
        error: ''
      };
    },
    methods: {
      async login() {
        if (!this.username || !this.password) return;
        this.loading = true;
        this.error = '';
        try {
          const res = await fetch('http://localhost:3001/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: this.username, password: this.password })
          });
          const body = await res.json();
          if (res.ok) {
            localStorage.setItem('username', this.username);
            this.$emit('authenticated');
          } else {
            this.error = body.error || body.message || 'Credenciales inválidas';
          }
        } catch {
          this.error = 'Error al conectar con el servidor';
        } finally {
          this.loading = false;
        }
      }
    }
  };
  </script>
  
  <style scoped>
  </style>