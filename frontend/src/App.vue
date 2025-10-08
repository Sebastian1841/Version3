<template>
  <div class="min-h-screen bg-gray-50 flex flex-col font-sans">

    <!-- Header -->
    <header
      v-if="isAuthenticated"
      class="bg-gradient-to-r from-[#162d38] to-[#ff6600] text-white py-6 shadow-md"
    >
      <div class="container mx-auto flex items-center justify-between px-6">
        <h1 class="text-4xl font-bold tracking-wide text-[#162d38]">
          Procesamiento de Datos
        </h1>
        <button
          @click="logout"
          class="bg-red-500 hover:bg-red-600 text-white py-2 px-4 rounded-lg transition"
        >
          Cerrar sesión
        </button>
      </div>
    </header>

    <!-- Login -->
    <Login v-if="!isAuthenticated" @authenticated="onAuthenticated" />

    <!-- Main Content -->
    <main v-else class="flex-grow container mx-auto px-6 py-10 space-y-12">

      <!-- Subir Archivos -->
      <div class="bg-white rounded-3xl shadow-xl p-8 space-y-6 border border-gray-200">
        <h2 class="text-2xl font-semibold text-gray-800 flex items-center gap-2">
          📂 Subir Archivos Excel
        </h2>

        <form @submit.prevent="subirArchivos" class="flex flex-col md:flex-row items-center gap-4">
          <input
            ref="fileInput"
            type="file"
            @change="handleFileChange"
            multiple
            accept=".xlsx"
            class="flex-1 border border-gray-300 p-3 rounded-lg text-gray-700 focus:ring-2 focus:ring-blue-500 shadow-sm"
          />
          <button
            type="submit"
            :disabled="!selectedFiles.length || uploading"
            class="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg disabled:opacity-50 transition-all shadow"
          >
            {{ uploading ? 'Subiendo...' : 'Subir Archivos' }}
          </button>
        </form>

        <div v-if="uploadMessage" class="text-green-600 font-medium">
          ✅ {{ uploadMessage }}
        </div>
        <div v-if="uploadError" class="text-red-600 font-medium">
          ❌ {{ uploadError }}
        </div>
      </div>

      <!-- Buscar Registros -->
      <div class="bg-white rounded-3xl shadow-xl p-8 space-y-8 border border-gray-200">
        <h2 class="text-2xl font-semibold text-gray-800 flex items-center gap-2">
          📅 Buscar Registros por Fecha
        </h2>

        <div class="flex flex-col md:flex-row items-center gap-4">
          <input
            v-model="desde"
            type="date"
            class="flex-1 border border-gray-300 p-3 rounded-lg text-gray-700 focus:ring-2 focus:ring-green-500 shadow-sm"
          />
          <input
            v-model="hasta"
            type="date"
            class="flex-1 border border-gray-300 p-3 rounded-lg text-gray-700 focus:ring-2 focus:ring-green-500 shadow-sm"
          />
          <button
            @click="buscar"
            class="bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg transition-all shadow"
          >
            Buscar
          </button>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">🧩 Campos a mostrar:</label>
          <div class="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-y-3 gap-x-6 text-sm">
            <label
              v-for="col in allColumns"
              :key="col"
              class="inline-flex items-center text-gray-800"
            >
              <input
                type="checkbox"
                v-model="columnasVisibles"
                :value="col"
                class="mr-2 accent-blue-600 w-4 h-4"
              />
              {{ col }}
            </label>
          </div>
        </div>

        <div v-if="loading" class="text-center py-6">
          <span class="text-blue-600 font-semibold text-lg">🔄 Cargando datos...</span>
        </div>

        <DataTable v-else :data="filteredData" :columns.sync="columnasVisibles" />
      </div>
      <!-- Dashboard -->
      <Dashboard :data="data" />
      <!-- ChatBot -->
      <div class="bg-white rounded-3xl shadow-xl p-8 border border-gray-200">
        <ChatBot :username="username" />
      </div>

    </main>

    <!-- Footer -->
    <footer class="bg-gray-200 text-center py-4 text-sm text-gray-600 border-t">
      © 2025 — <span class="font-semibold text-gray-700">Sinergy Group</span>
    </footer>

  </div>
</template>

<script>
import Login     from './Login.vue';
import DataTable from './components/DataTable.vue';
import ChatBot   from './components/ChatBot.vue';
import Dashboard from './components/Dashboard.vue'; // 👈 AÑADIDO

export default {
  name: 'App',
  components: { Login, DataTable, ChatBot, Dashboard }, // 👈 AÑADIDO Dashboard
  data() {
    return {
      username: localStorage.getItem('username') || '',
      selectedFiles: [],
      uploading: false,
      uploadMessage: '',
      uploadError: '',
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
      ]
    };
  },
  computed: {
    isAuthenticated() {
      return !!this.username;
    }
  },
  watch: {
    columnasVisibles() {
      this.filtrarColumnas();
    }
  },
  methods: {
    onAuthenticated() {
      this.username = localStorage.getItem('username');
    },
    logout() {
      localStorage.removeItem('username');
      this.username = '';
    },
    handleFileChange(event) {
      this.selectedFiles = Array.from(event.target.files);
    },
    async subirArchivos() {
      if (!this.selectedFiles.length) return;
      this.uploading = true;
      this.uploadMessage = '';
      this.uploadError = '';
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
        const res = await fetch(
          `http://localhost:3001/buscar?username=${this.username}&desde=${desde}&hasta=${hasta}`
        );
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
        console.error('Error buscando datos:', e);
      } finally {
        this.loading = false;
      }
    },
    filtrarColumnas() {
      this.filteredData = this.data.map(row => {
        const out = {};
        this.columnasVisibles.forEach(c => (out[c] = row[c]));
        return out;
      });
    },
    formatearFecha(fechaISO) {
      const [y, m, d] = fechaISO.split('-');
      return `${d}-${m}-${y}`;
    },
    extraerHora(hora, fecha) {
      return hora || (fecha.includes(' ') ? fecha.split(' ')[1] : '');
    },
    calcularZona(est) {
      if (!est) return '';
      const l = est.toLowerCase();
      return l.includes('ruta') || l.includes('km') || l.includes('autopista') ? 'Carretera' : 'Ciudad';
    },
    calcularRegionDesdeComuna(comuna) {
      if (!comuna) return '';
      const c = comuna.toLowerCase();
      if (c.includes('santiago')) return 'Metropolitana';
      if (c.includes('valparaíso') || c.includes('viña')) return 'Valparaíso';
      if (c.includes('talca') || c.includes('san javier')) return 'Maule';
      return '';
    },
    calcularPrecio(monto, litros) {
      const m = Math.abs(Number(monto)), l = Number(litros);
      return (!m || !l) ? '' : Math.round(m / l);
    }
  }
};
</script>

<style scoped>
</style>