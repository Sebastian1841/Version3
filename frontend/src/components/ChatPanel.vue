<template>
    <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white w-full max-w-xl rounded-lg shadow-xl overflow-hidden">
        <header class="bg-blue-600 text-white px-4 py-2 flex justify-between items-center">
          <h3 class="font-semibold">💬 Chat de Datos</h3>
          <button @click="$emit('close')" class="text-2xl leading-none">&times;</button>
        </header>
        <div class="p-4 h-96 flex flex-col">
          <div class="flex-1 overflow-y-auto space-y-3">
            <div v-for="(m,i) in messages" :key="i" :class="m.role==='user' ? 'text-right' : 'text-left'">
              <span
                :class="[
                  'inline-block p-2 rounded-lg',
                  m.role==='user' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'
                ]"
              >{{ m.content }}</span>
            </div>
          </div>
          <form @submit.prevent="send" class="mt-3 flex gap-2">
            <input
              v-model="input"
              placeholder="Escribe tu pregunta..."
              class="flex-1 border rounded p-2 focus:outline-none"
            />
            <button
              type="submit"
              class="bg-blue-600 text-white px-4 rounded disabled:opacity-50"
              :disabled="!input || loading"
            >{{ loading ? '⏳' : 'Enviar' }}</button>
          </form>
        </div>
      </div>
    </div>
  </template>
  
  <script>
  export default {
    name: 'ChatPanel',
    data() {
      return {
        input: '',
        messages: [],
        loading: false
      };
    },
    methods: {
      async send() {
        if (!this.input) return;
        this.messages.push({ role: 'user', content: this.input });
        this.loading = true;
        try {
          const res = await fetch('http://localhost:3001/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ query: this.input })
          });
          const body = await res.json();
          if (res.ok) {
            this.messages.push({ role: 'assistant', content: body.answer });
          } else {
            this.messages.push({ role: 'assistant', content: 'Error: ' + body.error });
          }
        } catch (e) {
          this.messages.push({ role: 'assistant', content: 'Error de conexión.' });
        } finally {
          this.loading = false;
          this.input = '';
        }
      }
    }
  };
  </script>
  
  <style scoped>
  /* opcional: scrollbar personalizado */
  </style>