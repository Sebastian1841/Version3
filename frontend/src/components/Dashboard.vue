<!-- src/components/Dashboard.vue -->
<template>
  <div class="bg-white shadow rounded-3xl p-8 space-y-6 border border-gray-200">
    <h2 class="text-2xl font-bold text-gray-800 mb-4">📊 Panel de Indicadores</h2>

    <!-- KPI Cards -->
    <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 text-center">
      <div class="bg-blue-50 p-4 rounded-xl">
        <div class="text-xl font-semibold">Volumen Total</div>
        <div class="text-3xl font-bold text-blue-600">{{ totalVolumen.toLocaleString() }} L</div>
      </div>
      <div class="bg-green-50 p-4 rounded-xl">
        <div class="text-xl font-semibold">Gasto Total</div>
        <div class="text-3xl font-bold text-green-600">${{ totalMonto.toLocaleString() }}</div>
      </div>
      <div class="bg-purple-50 p-4 rounded-xl">
        <div class="text-xl font-semibold">Precio Prom. x Litro</div>
        <div class="text-3xl font-bold text-purple-600">${{ precioPromedio }}</div>
      </div>
      <div class="bg-yellow-50 p-4 rounded-xl">
        <div class="text-xl font-semibold">Eventos de Carga</div>
        <div class="text-3xl font-bold text-yellow-600">{{ data.length }}</div>
      </div>
      <div class="bg-pink-50 p-4 rounded-xl">
        <div class="text-xl font-semibold">Vehículos Únicos</div>
        <div class="text-3xl font-bold text-pink-600">{{ totalVehiculos }}</div>
      </div>
      <div class="bg-indigo-50 p-4 rounded-xl">
        <div class="text-xl font-semibold">Distancia Recorrida</div>
        <div class="text-3xl font-bold text-indigo-600">{{ distanciaTotal.toLocaleString() }} km</div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'Dashboard',
  props: {
    data: {
      type: Array,
      required: true
    }
  },
  computed: {
    totalVolumen() {
      return this.data.reduce((sum, r) => sum + Number(r.Volumen || 0), 0);
    },
    totalMonto() {
      return this.data.reduce((sum, r) => sum + Number(r.Monto || 0), 0);
    },
    precioPromedio() {
      const l = this.totalVolumen;
      return l ? (this.totalMonto / l).toFixed(2) : 0;
    },
    totalVehiculos() {
      const set = new Set(this.data.map(r => r.Patente).filter(Boolean));
      return set.size;
    },
    distanciaTotal() {
      const odometros = this.data
        .map(r => parseFloat(r.Odómetro))
        .filter(n => !isNaN(n))
        .sort((a, b) => a - b);
      if (odometros.length < 2) return 0;
      return (odometros[odometros.length - 1] - odometros[0]).toFixed(1);
    }
  }
};
</script>

<style scoped>
</style>