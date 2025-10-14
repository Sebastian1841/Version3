// src/components/theme.js
import { ref } from 'vue';

// inicializa desde localStorage para que el estado sea consistente al recargar
const saved = localStorage.getItem('darkMode') === 'true';
export const isDarkMode = ref(saved);

// también sincroniza la clase en el DOM (opcional inicial)
if (isDarkMode.value) document.documentElement.classList.add('dark');
