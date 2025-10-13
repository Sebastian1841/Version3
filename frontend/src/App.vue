<template>
  <div
    class="min-h-screen flex flex-col font-extrabold bg-gray-50 text-gray-900 dark:bg-gray-900 dark:text-gray-100 transition-colors duration-500 ease-in-out">

    <!-- Header -->
    <header v-if="isAuthenticated" class="bg-gradient-to-r from-[#102372] to-[#162d38] text-white py-1 shadow-md">
      <div class="mx-auto flex items-center justify-between px-6">
        <img src="./imgs/logowebblanco.png" class=" h-12 w-45" />
        <div class="flex items-center gap-4">

          <!-- Dark Mode Toggle -->
          <button @click="toggleDarkMode"
            class="py-2 px-2 rounded-full bg-[#ff6600] hover:bg-[#102372] dark:bg-[#ff6600] dark:hover:bg-[#102372] text-white transition border border-gray-700 dark:border-blue-600">
            <Icon v-if="darkMode" icon="line-md:sunny-outline" class="w-4 h-4" />
            <Icon v-else icon="line-md:moon-loop" class="w-4 h-4" />
          </button>

          <!-- Logout -->
          <a @click="logout"
            class="group relative inline-flex items-center overflow-hidden rounded-lg bg-[#ff6600] hover:bg-[#102372] dark:bg-[#102372] dark:hover:bg-[#ff6600] px-5 py-1 text-white cursor-pointer transition-transform transform hover:-translate-y-0.5 hover:scale-105 border border-gray-700 dark:border-blue-600">
            <span class="absolute -start-full transition-all group-hover:start-4">
              <svg class="size-5 shadow-sm rtl:rotate-180" xmlns="http://www.w3.org/2000/svg" fill="none"
                viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </span>
            <span class="text-sm font-extrabold transition-all group-hover:ms-4">Cerrar Sesión</span>
          </a>
        </div>
      </div>
    </header>

    <!-- Login -->
    <Login v-if="!isAuthenticated" @authenticated="onAuthenticated" />


    <!-- Main -->
    <main v-else class="container mx-auto px-6 py-6 grid grid-cols-1 lg:grid-cols-[1.02fr_1fr] gap-6 items-start">


      <!-- Fila 1: Dashboard (ocupa todo el ancho) -->
      <section class="lg:col-span-2  ">

        <Dashboard :data="data" @kpi-selected="onKpiSelected" />
      </section>

      <!-- Fila 2: Columna izquierda (búsqueda + resultados) -->
      <section
        class="bg-white dark:bg-gray-800 rounded-3xl shadow-xl p-6 border border-gray-200 dark:border-gray-700 space-y-6">

        <!-- Filtros -->
        <div class="flex flex-wrap items-center gap-4">

          <!-- Selector de fechas -->
          <div class="relative">
            <button @click="showDatePicker = !showDatePicker"
              class="bg-[#ff6600] hover:bg-[#102372] dark:bg-[#102372] dark:hover:bg-[#ff6600] text-white px-3 py-2 text-sm rounded-lg shadow-sm transition border border-gray-700 dark:border-blue-600">
              📅 {{ desde && hasta ? `${desde} → ${hasta}` : 'Seleccionar rango de fechas' }}
            </button>

            <div v-if="showDatePicker"
              class="absolute z-20 mt-2 bg-white dark:bg-gray-800 p-4 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 flex gap-4">
              <div class="flex flex-col items-center">
                <label class="text-gray-700 dark:text-gray-200 text-sm mb-1">Desde</label>
                <input v-model="desde" type="date"
                  class="border p-2 rounded w-full focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100" />
              </div>
              <div class="flex flex-col items-center">
                <label class="text-gray-700 dark:text-gray-200 text-sm mb-1">Hasta</label>
                <input v-model="hasta" type="date"
                  class="border p-2 rounded w-full focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100" />
              </div>
              <div class="relative px-2 py-6">
                <button @click="showDatePicker = false"
                  class="bg-[#ff6600] hover:bg-[#102372] dark:bg-[#102372] dark:hover:bg-[#ff6600] text-white px-2 py-2 rounded transition border border-gray-700 dark:border-blue-600">
                  Aceptar
                </button>
              </div>
            </div>
          </div>

          <!-- Filtro campos -->
          <div class="relative">
            <button @click="showFields = !showFields"
              class="bg-[#ff6600] hover:bg-[#102372] dark:bg-[#102372] dark:hover:bg-[#ff6600] text-white px-4 py-2 text-sm rounded-lg shadow-sm transition border border-gray-700 dark:border-blue-600">
              🧩 Filtrar Campos
            </button>

            <div v-if="showFields"
              class="absolute z-20 mt-2 bg-white dark:bg-gray-800 p-4 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 max-h-60 overflow-y-auto space-y-2">
              <label v-for="col in allColumns" :key="col" class="flex items-center w-full">
                <input type="checkbox" v-model="columnasVisibles" :value="col" class="mr-2 w-4 h-4 accent-blue-600" />
                {{ col }}
              </label>
              <button @click="showFields = false"
                class="bg-[#ff6600] hover:bg-[#102372] dark:bg-[#102372] dark:hover:bg-[#ff6600] text-white px-4 py-2 rounded w-full mt-2 transition border border-gray-700 dark:border-blue-600">
                Aceptar
              </button>
            </div>
          </div>

          <!-- Botón buscar -->
          <button @click="buscar"
            class="text-sm bg-[#ff6600] hover:bg-[#102372] dark:bg-[#102372] dark:hover:bg-[#ff6600] text-white py-2 px-6 rounded-lg shadow transition border border-gray-700 dark:border-blue-600">
            🔍 Buscar
          </button>

          <!-- Subir Archivos Dropdown -->
          <div class="relative">
            <button @click="showUpload = !showUpload"
              class="bg-[#ff6600] text-sm hover:bg-[#102372] dark:bg-[#102372] dark:hover:bg-[#ff6600] text-white p-2 rounded-lg flex items-center gap-2 transition border border-gray-700 dark:border-blue-600">
              <Icon icon="line-md:document-add-twotone" class="w-6 h-6" />
              Subir Archivos
            </button>

            <transition enter-active-class="transition-all duration-100 ease-out" enter-from-class="opacity-0 scale-95"
              enter-to-class="opacity-100 scale-100" leave-active-class="transition-all duration-100 ease-in"
              leave-from-class="opacity-100 scale-100" leave-to-class="opacity-0 scale-95">
              <div v-show="showUpload"
                class="absolute top-full left-0 mt-2 bg-white dark:bg-gray-800 rounded-3xl shadow-xl p-6 border border-gray-200 dark:border-gray-700 z-50 overflow-hidden">
                <h2 class="text-sm font-extrabold text-gray-800 dark:text-gray-100 flex items-center gap-2">
                  📂 Subir Archivos Excel
                </h2>
                <form @submit.prevent="subirArchivos" class="flex flex-col md:flex-row items-center gap-4 mt-4">
                  <input ref="fileInput" type="file" @change="handleFileChange" multiple accept=".xlsx"
                    class="flex-1 border p-3 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100" />
                  <button type="submit" :disabled="!selectedFiles.length || uploading"
                    class="bg-[#ff6600] hover:bg-[#102372] dark:bg-[#102372] dark:hover:bg-[#ff6600] text-white py-1 px-6 rounded-lg transition border border-gray-700 dark:border-blue-600">
                    {{ uploading ? 'Subiendo...' : 'Subir Archivos' }}
                  </button>
                </form>
                <div v-if="uploadMessage" class="text-green-600 mt-2">✅ {{ uploadMessage }}</div>
                <div v-if="uploadError" class="text-red-600 mt-2">❌ {{ uploadError }}</div>
              </div>
            </transition>
          </div>
        </div> <!-- fin filtros -->

        <!-- Tabla de resultados -->
        <div>
          <div v-if="loading" class="text-center py-6">
            <span class="text-blue-600 dark:text-blue-400 font-extrabold text-lg">🔄 Cargando datos...</span>
          </div>
          <DataTable v-else :data="filteredData" :columns.sync="columnasVisibles" />
        </div>
      </section>

      <!-- Gráficos -->
      <section
        class="bg-white dark:bg-gray-800 rounded-3xl shadow-xl max-w-[550px] max-h-[400px] flex flex-col border border-gray-200 dark:border-gray-700 w-full h-full p-4">
        <KpiChart v-for="k in kpiActual" :key="k" :kpi="k" :data="filteredData" />


      </section>
    </main>


    <!-- Footer -->
    <footer
      class="mt-auto w-full bg-gray-200 dark:bg-gray-800 text-center py-4 text-sm text-gray-600 dark:text-gray-300 border-t dark:border-gray-700">
      © 2025 — <span class="font-extrabold text-gray-700 dark:text-gray-200">Sinergy Group</span>
    </footer>


    <!-- Chat flotante -->
    <button @click="showChat = true"
      :style="{ bottom: chatButtonPosition.bottom + 'px', right: chatButtonPosition.right + 'px' }"
      class="px-3 py-1 border border-gray-700 font-extrabold dark:border-blue-600 rounded-full shadow-2xl fixed bg-[#102372]  dark:bg-blue-950 dark:hover:bg-blue-950 text-white w-40 h-10 flex items-center justify-center z-50 transition transform hover:scale-110">
      <Icon icon="simple-icons:ollama" class="w-10 h-12" />
      <span class="text-sm">Tienes alguna pregunta?</span>
    </button>

    <div v-if="showChat" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white dark:bg-gray-800 w-full max-w-lg rounded-lg shadow-xl overflow-hidden relative">
        <button @click="showChat = false"
          class="absolute top-2 right-2 text-3xl font-extrabold text-gray-700 dark:text-gray-200 hover:text-gray-900 dark:hover:text-white">&times;</button>
        <ChatBot :username="username" />
      </div>
    </div>

  </div>
</template>



<script>
import Login from './Login.vue';
import DataTable from './components/DataTable.vue';
import ChatBot from './components/ChatBot.vue';
import Dashboard from './components/Dashboard.vue';
import { Icon } from '@iconify/vue';
import KpiChart from './components/Charts/KpiChart.vue'
import { isDarkMode } from './components/theme';



export default {
  name: 'App',
  components: { Login, DataTable, ChatBot, Icon, Dashboard, KpiChart },
  data() {
    return {
      username: localStorage.getItem('username') || '',
      selectedFiles: [],
      uploading: false,
      uploadMessage: '',
      uploadError: '',
      selectedKpi: 'volumen',
      kpis: ['volumen', 'gasto', 'precio', 'eventos', 'vehiculos', 'distancia'],
      data: [],
      filteredData: [],
      loading: false,
      desde: '',
      hasta: '',
      columnasVisibles: [
        'Fecha', 'Hora', 'Zona', 'Código', 'Patente', 'Tarjeta', 'Región',
        'Comuna', 'Estación de Servicio', 'Volumen', 'Precio', 'Monto', 'Odómetro', 'Proveedor'
      ],
      allColumns: [
        'Fecha', 'Hora', 'Zona', 'Código', 'Patente', 'Tarjeta', 'Región',
        'Comuna', 'Estación de Servicio', 'Volumen', 'Precio', 'Monto', 'Odómetro', 'Proveedor'
      ],
      showChat: false,
      chatButtonPosition: { bottom: 24, right: 24 },
      showDatePicker: false,
      showFields: false,
      chatInterval: null,
      darkMode: false,
      showUpload: false
    };
  },
  computed: {
    kpiActual() {
      return this.kpis.filter(k => k === this.selectedKpi);
    },

    isAuthenticated() {
      return !!this.username;
    }
  },
  watch: {
    columnasVisibles() { this.filtrarColumnas(); }
  },
  mounted() {
    // Restaurar preferencia de Dark Mode
    const darkPref = localStorage.getItem('darkMode') === 'true';
    if (darkPref) {
      this.darkMode = true;
      document.documentElement.classList.add('dark');
    }

    // Botón de chat animado
    let direction = 1;
    this.chatInterval = setInterval(() => {
      this.chatButtonPosition.bottom += direction;
      if (this.chatButtonPosition.bottom > 40 || this.chatButtonPosition.bottom < 20) direction *= -1;
    }, 800);
  },
  beforeDestroy() {
    if (this.chatInterval) clearInterval(this.chatInterval);
  },
  methods: {
    onAuthenticated() { this.username = localStorage.getItem('username'); },
    toggleDarkMode() {
      isDarkMode.value = !isDarkMode.value;
      localStorage.setItem('darkMode', isDarkMode.value);
      document.documentElement.classList.toggle('dark', isDarkMode.value);
    },
    onKpiSelected(kpi) {
      this.selectedKpi = kpi;
    },


    logout() { localStorage.removeItem('username'); this.username = ''; },
    handleFileChange(event) { this.selectedFiles = Array.from(event.target.files); },
    async subirArchivos() {
      if (!this.selectedFiles.length) return;
      this.uploading = true; this.uploadMessage = ''; this.uploadError = '';
      const formData = new FormData();
      formData.append('username', this.username);
      this.selectedFiles.forEach(f => formData.append('files', f));

      try {
        const res = await fetch('http://localhost:3001/upload', { method: 'POST', body: formData });
        const body = await res.json();
        if (res.ok) {
          this.uploadMessage = 'Archivos subidos y procesados correctamente.';
          this.selectedFiles = [];
          this.$refs.fileInput.value = '';
        } else {
          this.uploadError = body.error || 'Error subiendo archivos.';
        }
      } catch {
        this.uploadError = 'Error conectando al servidor.';
      } finally {
        this.uploading = false;
      }
    },
    async buscar() {
      if (!this.desde || !this.hasta) {
        alert('Por favor selecciona ambas fechas.');
        return;
      }

      this.loading = true;
      this.data = [];

      try {
        const desde = this.formatearFecha(this.desde);
        const hasta = this.formatearFecha(this.hasta);

        const res = await fetch(`http://localhost:3001/buscar?username=${this.username}&desde=${desde}&hasta=${hasta}`);
        const arr = await res.json();


        this.data = arr.map(item => {
          const monto = Math.abs(item['Monto'] || 0);
          return {
            Fecha: item['Fecha Transacción'] || item['Fecha'] || '',
            Hora: this.extraerHora(item['Hora Transacción'], item['Fecha']),
            Zona: this.calcularZona(item['Estación de Servicio'] || item['Estación']),
            Código: item['N° Vehículo'] || '',
            Patente: item['Patente'] || '',
            Tarjeta: item['Tarjeta'] || '',
            Región: item['Región'] || this.calcularRegionDesdeComuna(item['Comuna']) || '',
            Comuna: item['Comuna'] || '',
            'Estación de Servicio': item['Estación de Servicio'] || item['Estación'] || '',
            Volumen: item['Volumen'] || item['Litros'] || '',
            Precio: item['Precio'] || this.calcularPrecio(monto, item['Litros']),
            Monto: monto,
            Odómetro: item['Odómetro (Kms.)'] || item['Odometro'] || '',
            Proveedor: item['proveedor'] || ''
          };
        });


        this.filtrarColumnas();


      } catch (e) {
        console.error('❌ Error buscando datos:', e);
      } finally {
        this.loading = false;
      }
    },

    filtrarColumnas() {
      this.filteredData = this.data.map(row => {
        const out = {}; this.columnasVisibles.forEach(c => out[c] = row[c]); return out;
      });
    },
    formatearFecha(fechaISO) { const [y, m, d] = fechaISO.split('-'); return `${d}-${m}-${y}`; },
    extraerHora(hora, fecha) { return hora || (fecha && fecha.includes(' ') ? fecha.split(' ')[1] : ''); },
    calcularZona(est) { if (!est) return ''; const l = est.toLowerCase(); return l.includes('ruta') || l.includes('km') || l.includes('autopista') ? 'Carretera' : 'Ciudad'; },
    calcularRegionDesdeComuna(comuna) { if (!comuna) return ''; const c = comuna.toLowerCase(); if (c.includes('santiago')) return 'Metropolitana'; if (c.includes('valparaíso') || c.includes('viña')) return 'Valparaíso'; if (c.includes('talca') || c.includes('san javier')) return 'Maule'; return ''; },
    calcularPrecio(monto, litros) { const m = Math.abs(Number(monto)), l = Number(litros); return (!m || !l) ? '' : Math.round(m / l); }
  }
};
</script>


<style scoped></style>
