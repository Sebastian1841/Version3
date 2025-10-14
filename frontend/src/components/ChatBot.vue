<template>
  <div class="flex flex-col h-full w-full rounded-xl shadow-xl bg-white dark:bg-gray-800 overflow-hidden">
    <!-- Header -->
    <div class="flex items-center justify-between bg-blue-900 dark:bg-blue-950 text-white p-2">
      <Icon icon="simple-icons:ollama" class="w-6 h-6" />
      <span class="text-sm font-bold">Chatbot</span>
      <button @click="$emit('close')" class="text-xl font-bold">&times;</button>
    </div>

    <!-- Mensajes -->
    <div ref="chatContainer" class="flex-1 overflow-y-auto p-2 space-y-2 flex flex-col">
      <div v-for="(msg, index) in conversation" :key="index" class="max-w-[80%] break-words"
        :class="msg.from === 'user' ? 'self-end text-right' : 'self-start text-left'">
        <div :class="[
          'p-2 rounded inline-block text-sm',
          msg.from === 'user'
            ? 'bg-blue-100 dark:bg-blue-700/60 text-gray-900 dark:text-gray-100'
            : 'bg-gray-100 dark:bg-gray-700/40 text-gray-900 dark:text-gray-100'
        ]">
          <strong class="block text-xs opacity-80 mb-1">{{ msg.from === 'user' ? 'Tú' : 'Bot' }}</strong>
          <div v-html="msg.text.replace(/\n/g, '<br>')"></div>
        </div>
      </div>
    </div>

    <!-- Input + botón enviar -->
    <div class="flex p-2 gap-2 border-t border-gray-200 dark:border-gray-700">
      <input type="text" v-model="prompt" @keyup.enter="send" placeholder="Escribe tu mensaje..."
        class="flex-1 p-2 rounded border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 text-sm"
        :disabled="loading" />
      <button @click="send"
        class="bg-blue-900 dark:bg-blue-950 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 dark:hover:bg-blue-800"
        :disabled="!prompt || loading">
        {{ loading ? '⏳' : 'Enviar' }}
      </button>
    </div>
  </div>
</template>

<script>
import { Icon } from '@iconify/vue';

export default {
  name: "ChatBot",
  components: { Icon },
  props: { username: { type: String, default: "" } },
  data() {
    return {
      prompt: "",
      conversation: [],
      loading: false,
      backendURL: window.location.hostname === "localhost" ? "http://localhost:3001" : "http://backend:3001",
    };
  },
  methods: {
    async send() {
      if (!this.prompt.trim()) return;

      const userPrompt = this.prompt.trim();
      const sessionId = sessionStorage.getItem("sessionId") || Math.random().toString(36).substr(2, 9);
      sessionStorage.setItem("sessionId", sessionId);

      this.conversation.push({ from: "user", text: userPrompt });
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
        this.$nextTick(this.scrollToBottom);
        this.saveConversation();
      }
    },
    scrollToBottom() {
      const container = this.$refs.chatContainer;
      if (container) container.scrollTop = container.scrollHeight;
    },
    saveConversation() {
      sessionStorage.setItem("chatConversation", JSON.stringify(this.conversation));
    },
    loadConversation() {
      const saved = sessionStorage.getItem("chatConversation");
      if (saved) this.conversation = JSON.parse(saved);
    },
    clearConversation() {
      sessionStorage.removeItem("chatConversation");
      sessionStorage.removeItem("sessionId");
      this.conversation = [];
    }
  },
  mounted() {
    this.loadConversation();
    this.$nextTick(this.scrollToBottom);
  },
  watch: {
    conversation() {
      this.$nextTick(this.scrollToBottom);
      this.saveConversation();
    }
  }
};
</script>
