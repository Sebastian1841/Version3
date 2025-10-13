<template>
  <component :is="chartComponent" :data="data" v-if="chartComponent" />
</template>

<script>
import KpiChartDistancia from './KpiChartDistancia.vue'
import KpiChartVolumen from './KpiChartVolumen.vue'
import KpiChartGasto from './KpiChartGasto.vue'
import KpiChartEventos from './KpiChartEventos.vue'
import KpiChartVehiculos from './KpiChartVehiculos.vue'
import KpiChartPrecio from './KpiChartPrecio.vue'

export default {
  name: 'KpiChart',
  props: {
    kpi: { type: String, required: true },
    data: { type: Array, required: true }
  },
  computed: {
    
    chartComponent() {
      switch (this.kpi) {
        case 'distancia': return KpiChartDistancia
        case 'volumen': return KpiChartVolumen
        case 'gasto': return KpiChartGasto
        case 'eventos': return KpiChartEventos
        case 'vehiculos': return KpiChartVehiculos
        case 'precio': return KpiChartPrecio
        default: return null
      }
    }
  },  
}
</script>
