<template>
  <div class="bg-white dark:bg-gray-800 shadow rounded-3xl p-5 space-y-6 border border-gray-200 dark:border-gray-700 transition-colors duration-300">
    <h2 class="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-4 flex items-center gap-2">📊 Panel de Indicadores</h2>

    <div class="grid sm:grid-cols-3 lg:grid-cols-6 gap-6 text-center">
  <!-- Volumen Total -->
      <div
        class="group cursor-pointer bg-blue-50 dark:bg-blue-900/30 p-4 rounded-xl transition-all duration-300 transform hover:scale-105 hover:shadow-lg border border-transparent hover:border-blue-300 dark:hover:border-blue-600"
        @click="$emit('kpi-selected', 'volumen')"
      >
        <div class="flex justify-center mb-1 text-blue-500 dark:text-blue-400">
          <i-lucide-gauge class="w-6 h-6" />
        </div>
        <div class="text-xl font-semibold text-gray-800 dark:text-gray-200">Volumen Total</div>
        <div class="text-3xl font-bold text-blue-600 dark:text-blue-400">{{ formatearNumero(totalVolumen) }} L</div>
      </div>

      <!-- Gasto Total -->
      <div
        class="group cursor-pointer bg-green-50 dark:bg-green-900/30 p-4 rounded-xl transition-all duration-300 transform hover:scale-105 hover:shadow-lg border border-transparent hover:border-green-300 dark:hover:border-green-600"
        @click="$emit('kpi-selected', 'gasto')"
      >
        <div class="flex justify-center mb-1 text-green-500 dark:text-green-400">
          <i-lucide-wallet class="w-6 h-6" />
        </div>
        <div class="text-xl font-semibold text-gray-800 dark:text-gray-200">Gasto Total</div>
        <div class="text-3xl font-bold text-green-600 dark:text-green-400">${{ formatearNumero(totalMonto) }}</div>
      </div>

      <!-- Precio Promedio -->
      <div
        class="group cursor-pointer bg-purple-50 dark:bg-purple-900/30 p-4 rounded-xl transition-all duration-300 transform hover:scale-105 hover:shadow-lg border border-transparent hover:border-purple-300 dark:hover:border-purple-600"
        @click="$emit('kpi-selected', 'precio')"
      >
        <div class="flex justify-center mb-1 text-purple-500 dark:text-purple-400">
          <i-lucide-dollar-sign class="w-6 h-6" />
        </div>
        <div class="text-xl font-semibold text-gray-800 dark:text-gray-200">Precio Prom. x Litro</div>
        <div class="text-3xl font-bold text-purple-600 dark:text-purple-400">${{ precioPromedio }}</div>
      </div>

      <!-- Eventos de Carga -->
      <div
        class="group cursor-pointer bg-yellow-50 dark:bg-yellow-900/30 p-4 rounded-xl transition-all duration-300 transform hover:scale-105 hover:shadow-lg border border-transparent hover:border-yellow-300 dark:hover:border-yellow-600"
        @click="$emit('kpi-selected', 'eventos')"
      >
        <div class="flex justify-center mb-1 text-yellow-500 dark:text-yellow-400">
          <i-lucide-activity class="w-6 h-6" />
        </div>
        <div class="text-xl font-semibold text-gray-800 dark:text-gray-200">Eventos de Carga</div>
        <div class="text-3xl font-bold text-yellow-600 dark:text-yellow-400">{{ data.length }}</div>
      </div>

      <!-- Vehículos únicos -->
      <div
        class="group cursor-pointer bg-pink-50 dark:bg-pink-900/30 p-4 rounded-xl transition-all duration-300 transform hover:scale-105 hover:shadow-lg border border-transparent hover:border-pink-300 dark:hover:border-pink-600"
        @click="$emit('kpi-selected', 'vehiculos')"
      >
        <div class="flex justify-center mb-1 text-pink-500 dark:text-pink-400">
          <i-lucide-car class="w-6 h-6" />
        </div>
        <div class="text-xl font-semibold text-gray-800 dark:text-gray-200">Vehículos Únicos</div>
        <div class="text-3xl font-bold text-pink-600 dark:text-pink-400">{{ totalVehiculos }}</div>
      </div>

      <!-- Distancia Total -->
      <div
        class="group cursor-pointer bg-indigo-50 dark:bg-indigo-900/30 p-4 rounded-xl transition-all duration-300 transform hover:scale-105 hover:shadow-lg border border-transparent hover:border-indigo-300 dark:hover:border-indigo-600"
        @click="$emit('kpi-selected', 'distancia')"
      >
        <div class="flex justify-center mb-1 text-indigo-500 dark:text-indigo-400">
          <i-lucide-map class="w-6 h-6" />
        </div>
        <div class="text-xl font-semibold text-gray-800 dark:text-gray-200">Distancia Recorrida</div>
        <div class="text-3xl font-bold text-indigo-600 dark:text-indigo-400">{{ formatearNumero(distanciaTotal) }} km</div>
      </div>
    </div>
  </div>
</template>

<script>
import { Gauge, Wallet, DollarSign, Activity, Car, Map } from 'lucide-vue-next';

export default {
  name: 'Dashboard',
  components: {
    'i-lucide-gauge': Gauge,
    'i-lucide-wallet': Wallet,
    'i-lucide-dollar-sign': DollarSign,
    'i-lucide-activity': Activity,
    'i-lucide-car': Car,
    'i-lucide-map': Map
  },
  props: { data: Array },
  computed: {
    totalVolumen() { return this.data.reduce((sum, r) => sum + Number(r.Volumen || 0), 0); },
    totalMonto() { return this.data.reduce((sum, r) => sum + Number(r.Monto || 0), 0); },
    precioPromedio() {
      const l = this.totalVolumen;
      return l ? (this.totalMonto / l).toFixed(2) : 0;
    },
    totalVehiculos() {
      return new Set(this.data.map(r => r.Patente).filter(Boolean)).size;
    },
    distanciaTotal() {
      const odos = this.data.map(r => parseFloat(r.Odómetro)).filter(n => !isNaN(n));
      if(odos.length<2) return 0;
      return (Math.max(...odos)-Math.min(...odos)).toFixed(1);
    }
  },
  methods: {
    formatearNumero(valor) { return new Intl.NumberFormat('es-CL').format(valor); }
  }
};
</script>

<style scoped>
.group:hover i { transform: scale(1.2); transition: transform 0.2s ease-in-out; }
</style>
