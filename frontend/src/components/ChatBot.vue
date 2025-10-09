<template>
  <div class="chat-shell bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-lg shadow-md transition-colors duration-300">
    <!-- contenedor interior con bordes (la X quedará fuera desde App.vue) -->
    <div class="flex flex-col h-[500px] w-full border border-gray-200 dark:border-gray-700 rounded p-3">
      <!-- Conversación con scroll -->
      <div ref="chatContainer" class="flex-1 overflow-y-auto space-y-3 mb-3 flex flex-col px-2">
        <div
          v-for="(msg, i) in conversation"
          :key="i"
          class="max-w-xl break-words"
          :class="msg.from === 'user' ? 'self-end text-right' : 'self-start text-left'"
        >
          <div
            :class="[
              'p-3 rounded inline-block',
              msg.from === 'user'
                ? 'bg-blue-100 dark:bg-blue-700/60 text-gray-900 dark:text-gray-100'
                : 'bg-gray-100 dark:bg-gray-700/40 text-gray-900 dark:text-gray-100'
            ]"
          >
            <strong class="block text-sm opacity-80 mb-1">{{ msg.from === 'user' ? 'Tú' : 'Bot' }}</strong>
            <div v-html="msg.text.replace(/\n/g, '<br>')" class="text-sm leading-relaxed"></div>
          </div>
        </div>
      </div>

      <!-- Entrada del usuario -->
      <form @submit.prevent="send" class="flex items-center gap-2">
        <input
          v-model="prompt"
          type="text"
          placeholder="Escribe tu pregunta..."
          class="flex-1 border rounded p-2 focus:outline-none focus:ring-2 focus:ring-blue-400
                 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 border-gray-300 dark:border-gray-600
                 placeholder-gray-400 dark:placeholder-gray-400 transition-colors duration-200"
          :disabled="loading"
        />
        <button
          type="submit"
          class="bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-50"
          :disabled="!prompt || loading"
        >
          {{ loading ? '⏳' : 'Enviar' }}
        </button>
      </form>
    </div>
  </div>
</template>

<script>
export default {
  name: "ChatBot",
  props: {
    username: { type: String, default: "" }
  },
  data() {
    return {
      prompt: "",
      conversation: [],
      loading: false,
      backendURL:
        window.location.hostname === "localhost" ? "http://localhost:3001" : "http://backend:3001",
    };
  },
  methods: {
    async send() {
      if (!this.prompt.trim()) return;

      const userPrompt = this.prompt.trim();
      const sessionId = localStorage.getItem("sessionId") || Math.random().toString(36).substr(2, 9);
      localStorage.setItem("sessionId", sessionId);

      // Guardar mensaje del usuario
      this.conversation.push({ from: "user", text: userPrompt });
      // Mensaje temporal del bot
      const botIndex = this.conversation.push({ from: "bot", text: "Procesando tu consulta..." }) - 1;

      this.prompt = "";
      this.loading = true;

      try {
        const res = await fetch(`${this.backendURL}/chat`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt: userPrompt, sessionId })
        });

        const body = await res.json();
        this.conversation[botIndex].text = body.reply || "Error en la consulta.";
      } catch (e) {
        this.conversation[botIndex].text = "Error conectando al servidor.";
      } finally {
        this.loading = false;
        this.$nextTick(() => this.scrollToBottom());
      }
    },
    scrollToBottom() {
      const container = this.$refs.chatContainer;
      if (container) container.scrollTop = container.scrollHeight;
    }
  },
  mounted() {
    // opcional: restaurar conversación o scroll inicial
    this.$nextTick(() => this.scrollToBottom());
  }
};
</script>

<style>
/* Scrollbar neutro que funciona en claro y oscuro; si quieres ajustar más, añade reglas globales */
.chat-shell ::-webkit-scrollbar {
  width: 8px;
}
.chat-shell ::-webkit-scrollbar-thumb {
  background-color: rgba(0,0,0,0.18);
  border-radius: 6px;
}
.dark .chat-shell ::-webkit-scrollbar-thumb {
  background-color: rgba(255,255,255,0.08);
}

/* Firefox */
.chat-shell {
  scrollbar-width: thin;
  scrollbar-color: rgba(0,0,0,0.18) transparent;
}
.dark .chat-shell {
  scrollbar-color: rgba(255,255,255,0.08) transparent;
}
</style>
