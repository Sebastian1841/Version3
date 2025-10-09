  <template>
    <div class="min-h-screen flex flex-col font-sans bg-gray-50 text-gray-900 dark:bg-gray-900 dark:text-gray-100 transition-colors duration-500 ease-in-out">
      <!-- Header -->
      <header v-if="isAuthenticated" class="bg-gradient-to-r from-[#162D38] to-[#0d1780] text-white py-6 shadow-md">
        <div class=" mx-auto flex items-center justify-between px-6">
          <h1 class="text-4xl font-bold tracking-wide">Procesamiento de Datos</h1>
          <div class="flex items-center gap-4">
            <!-- Dark Mode Toggle -->
            <button @click="toggleDarkMode" class="p-2 rounded-full bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 transition">
              <span v-if="darkMode">🌙</span>
              <span v-else>☀️</span>
            </button>
            <!-- Logout estilizado -->
            <button @click="logout"
                    class="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-[#FF6F00] to-[#004B87]
                          rounded-lg shadow-lg hover:from-[#FF8C00] hover:to-[#003366]
                          transition-transform transform hover:-translate-y-0.5 hover:scale-105
                          font-semibold focus:outline-none focus:ring-2 focus:ring-[#FF6F00] focus:ring-opacity-50">
              <span>Cerrar sesión</span>
              <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7"/>
              </svg>
            </button>
          </div>
        </div>
      </header>

      <!-- Login -->
      <Login v-if="!isAuthenticated" @authenticated="onAuthenticated" />

      <!-- Main -->
      <main v-else class="flex-grow  mx-auto px-6 py-10 space-y-10">

        <!-- Dashboard -->
      <Dashboard :data="data" @kpi-selected="onKpiSelected" />



        <!-- PANEL PRINCIPAL -->
      <div class="grid grid-cols-1 lg:grid-cols-5 gap-6 items-stretch">


          <!-- COLUMNA IZQUIERDA: búsqueda + resultados -->
          <div class="lg:col-span-3 row-span-1 bg-white dark:bg-gray-800 rounded-3xl shadow-xl p-6 border border-gray-200 dark:border-gray-700 space-y-6">

            <h2 class="text-2xl font-semibold text-gray-800 dark:text-gray-100 flex items-center gap-2">📅 Buscar y Ver Resultados</h2>

            <!-- Filtros -->
            <div class="flex flex-wrap items-center gap-4">

              <!-- Selector de fechas -->
              <div class="relative">
                <button @click="showDatePicker = !showDatePicker"
                  class="bg-gray-100 dark:bg-gray-700 px-4 py-2 rounded-lg shadow-sm hover:bg-gray-200 dark:hover:bg-gray-600 transition">
                  📅 {{ desde && hasta ? `${desde} → ${hasta}` : 'Seleccionar rango de fechas' }}
                </button>
                <div v-if="showDatePicker"
                  class="absolute z-20 mt-2 bg-white dark:bg-gray-800 p-4 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 flex gap-4">
                  <div class="flex flex-col items-center">
                    <label class="text-gray-700 dark:text-gray-200 text-sm mb-1">Desde</label>
                    <input v-model="desde" type="date" class="border p-2 rounded w-full focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100" />
                  </div>
                  <div class="flex flex-col items-center">
                    <label class="text-gray-700 dark:text-gray-200 text-sm mb-1">Hasta</label>
                    <input v-model="hasta" type="date" class="border p-2 rounded w-full focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100" />
                  </div>
                  <button @click="showDatePicker = false"
                    class="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded self-end">Aceptar</button>
                </div>
              </div>

              <!-- Botón buscar -->
              <button @click="buscar"
                class="bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white py-2 px-6 rounded-lg shadow transition">
                🔍 Buscar
              </button>

              <!-- Filtro campos -->
              <div class="relative">
                <button @click="showFields = !showFields"
                  class="bg-gray-100 dark:bg-gray-700 px-4 py-2 rounded-lg shadow-sm hover:bg-gray-200 dark:hover:bg-gray-600 transition">
                  🧩 Filtrar Campos
                </button>
                <div v-if="showFields"
                  class="absolute z-20 mt-2 bg-white dark:bg-gray-800 p-4 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 max-h-60 overflow-y-auto space-y-2">
                  <label v-for="col in allColumns" :key="col" class="flex items-center w-full">
                    <input type="checkbox" v-model="columnasVisibles" :value="col"
                      class="mr-2 w-4 h-4 accent-blue-600" /> {{ col }}
                  </label>
                  <button @click="showFields = false"
                    class="bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white px-4 py-2 rounded w-full mt-2">Aceptar</button>
                </div>
              </div>

            </div>

            <!-- Tabla de resultados -->
            <div>
              <h3 class="text-xl font-semibold text-gray-700 dark:text-gray-200 mt-6 mb-2">📋 Resultados</h3>
              <div v-if="loading" class="text-center py-6">
                <span class="text-blue-600 dark:text-blue-400 font-semibold text-lg">🔄 Cargando datos...</span>
              </div>
              <DataTable v-else :data="filteredData" :columns.sync="columnasVisibles" />
            </div>
          </div>

          <!-- COLUMNA DERECHA: charts -->
          <div
            class="bg-white dark:bg-gray-800 rounded-3xl shadow-xl row-span-2 col-span-2 p-6 border border-gray-200 dark:border-gray-700 w-full h-full"
          >
          <KpiChart v-if="filteredData.length" :kpi="selectedKpi" :data="filteredData" />


          </div>


        </div>

      </main>

      <!-- Footer -->
      <footer class="bg-gray-200 dark:bg-gray-800 text-center py-4 text-sm text-gray-600 dark:text-gray-300 border-t dark:border-gray-700">
        © 2025 — <span class="font-semibold text-gray-700 dark:text-gray-200">Sinergy Group</span>
      </footer>

      <!-- Chat flotante -->
      <button
        @click="showChat = true"
        :style="{ bottom: chatButtonPosition.bottom + 'px', right: chatButtonPosition.right + 'px' }"
        class="fixed bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white rounded-full w-16 h-16 shadow-lg flex items-center justify-center z-50 transition transform hover:scale-110">
        💬
      </button>

      <div v-if="showChat" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div class="bg-white dark:bg-gray-800 w-full max-w-lg rounded-lg shadow-xl overflow-hidden relative">
          <button @click="showChat = false"
            class="absolute top-2 right-2 text-2xl font-bold text-gray-700 dark:text-gray-200 hover:text-gray-900 dark:hover:text-white">&times;</button>
          <ChatBot :username="username" />
        </div>
      </div>

    </div>
  </template>

  <script>
  import Login     from './Login.vue';
  import DataTable from './components/DataTable.vue';
  import ChatBot   from './components/ChatBot.vue';
  import Dashboard from './components/Dashboard.vue';
  import KpiChart from './components/KpiChart.vue'; // Ajusta la ruta según tu estructura


  export default {
    name: 'App',
    components: { Login, DataTable, ChatBot, Dashboard, KpiChart },
    data() {
      return {
        username: localStorage.getItem('username') || '',
        selectedFiles: [],
        uploading: false,
        uploadMessage: '',
        uploadError: '',
        selectedKpi: 'volumen',
        data: [],
        filteredData: [],
        loading: false,
        desde: '',
        hasta: '',
        columnasVisibles: [
          'Fecha','Hora','Zona','Código','Patente','Tarjeta','Región',
          'Comuna','Estación de Servicio','Volumen','Precio','Monto','Odómetro','Proveedor'
        ],
        allColumns: [
          'Fecha','Hora','Zona','Código','Patente','Tarjeta','Región',
          'Comuna','Estación de Servicio','Volumen','Precio','Monto','Odómetro','Proveedor'
        ],
        showChat: false,
        chatButtonPosition: { bottom: 24, right: 24 },
        showDatePicker: false,
        showFields: false,
        chatInterval: null,
        darkMode: false
      };
    },
    computed: {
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
        this.darkMode = !this.darkMode;
        localStorage.setItem('darkMode', this.darkMode);
        if (this.darkMode) {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
      },
      onKpiSelected(kpi) {
        console.log('🎯 KPI seleccionado:', kpi);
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
        if (!this.desde || !this.hasta) { alert('Por favor selecciona ambas fechas.'); return; }
        this.loading = true; this.data = [];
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
          console.log('📥 filteredData actualizado:', this.filteredData);
        } catch (e) { console.error('Error buscando datos:', e); }
        finally { this.loading = false; }
      },
      filtrarColumnas() {
        this.filteredData = this.data.map(row => {
          const out = {}; this.columnasVisibles.forEach(c => out[c] = row[c]); return out;
        });
      },
      formatearFecha(fechaISO) { const [y,m,d]=fechaISO.split('-'); return `${d}-${m}-${y}`; },
      extraerHora(hora,fecha){ return hora || (fecha && fecha.includes(' ') ? fecha.split(' ')[1] : ''); },
      calcularZona(est){ if(!est) return ''; const l = est.toLowerCase(); return l.includes('ruta') || l.includes('km') || l.includes('autopista') ? 'Carretera' : 'Ciudad'; },
      calcularRegionDesdeComuna(comuna){ if(!comuna) return ''; const c=comuna.toLowerCase(); if(c.includes('santiago')) return 'Metropolitana'; if(c.includes('valparaíso')||c.includes('viña')) return 'Valparaíso'; if(c.includes('talca')||c.includes('san javier')) return 'Maule'; return ''; },
      calcularPrecio(monto,litros){ const m=Math.abs(Number(monto)),l=Number(litros); return (!m||!l)?'':Math.round(m/l); }
    }
  };
  </script>


  <style scoped>
  /* Todo manejado por Tailwind; puedes agregar detalles si quieres */


      /* <div class="bg-white dark:bg-gray-800 rounded-3xl shadow-xl p-6 border border-gray-200 dark:border-gray-700">
          <h2 class="text-2xl font-semibold text-gray-800 dark:text-gray-100 flex items-center gap-2">📂 Subir Archivos Excel</h2>
          <form @submit.prevent="subirArchivos" class="flex flex-col md:flex-row items-center gap-4 mt-4">
            <input ref="fileInput" type="file" @change="handleFileChange" multiple accept=".xlsx"
              class="flex-1 border p-3 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100" />
            <button type="submit" :disabled="!selectedFiles.length || uploading"
              class="bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white py-3 px-6 rounded-lg transition">
              {{ uploading ? 'Subiendo...' : 'Subir Archivos' }}
            </button>
          </form>
          <div v-if="uploadMessage" class="text-green-600 mt-2">✅ {{ uploadMessage }}</div>
          <div v-if="uploadError" class="text-red-600 mt-2">❌ {{ uploadError }}</div>
        </div>*/
  </style>
