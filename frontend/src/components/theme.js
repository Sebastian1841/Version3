// src/theme.js
import { ref } from 'vue';

export const isDarkMode = ref(document.documentElement.classList.contains('dark'));
