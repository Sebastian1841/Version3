<template>
  <div class="flex flex-col h-[500px] w-full border rounded p-2">
    <!-- Conversación con scroll -->
    <div ref="chatContainer" class="flex-1 overflow-y-auto space-y-2 mb-2 flex flex-col">
      <div v-for="(msg, i) in conversation" :key="i"
           class="p-2 rounded max-w-xl break-words"
           :class="msg.from === 'user' ? 'bg-blue-100 self-end' : 'bg-gray-100 self-start'">
        <strong>{{ msg.from === 'user' ? 'Tú:' : 'Bot:' }}</strong>
        <span v-html="msg.text.replace(/\n/g, '<br>')"></span>
      </div>
    </div>

    <!-- Entrada del usuario -->
    <div class="flex space-x-2">
      <input v-model="prompt" type="text" placeholder="Escribe tu pregunta..." class="flex-1 border rounded p-2"
             @keyup.enter="send" />
      <button @click="send" class="bg-blue-600 hover:bg-blue-700 text-white px-4 rounded">Enviar</button>
    </div>
  </div>
</template>

<script>
export default {
  name: "ChatBot",
  data() {
    return {
      prompt: "",
      conversation: [],
      backendURL: window.location.hostname === "localhost" ? "http://localhost:3001" : "http://backend:3001",
    };
  },
  methods: {
    async send() {
      if (!this.prompt.trim()) return;

      const userPrompt = this.prompt.trim();
      const sessionId = localStorage.getItem("sessionId") || Math.random().toString(36).substr(2, 9);
      localStorage.setItem("sessionId", sessionId);

      this.conversation.push({ from: "user", text: userPrompt });
      const botIndex = this.conversation.push({ from: "bot", text: "Procesando tu consulta..." }) - 1;

      this.prompt = "";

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
        this.$nextTick(() => {
          const container = this.$refs.chatContainer;
          container.scrollTop = container.scrollHeight;
        });
      }
    }
  }
};
</script>
