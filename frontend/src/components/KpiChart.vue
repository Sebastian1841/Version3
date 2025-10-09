<template>
  <div>
    <canvas ref="chartCanvas"></canvas>
  </div>
</template>

<script>
import { Chart, registerables } from 'chart.js';
Chart.register(...registerables);

export default {
  name: 'KpiChart',
  props: {
    data: { type: Array, required: true },
    kpi: { type: String, required: true } // KPI seleccionado
  },
  watch: {
    data: 'updateChart',
    kpi: 'updateChart'
  },
  mounted() {
    this.initChart();
  },
  methods: {
    initChart() {
      console.log('✅ initChart llamado');
      const ctx = this.$refs.chartCanvas.getContext('2d');
      console.log('Canvas ref:', this.$refs.chartCanvas);

      const chartData = this.getChartData();
      console.log('Datos iniciales del chart:', chartData);

      this.chart = new Chart(ctx, {
        type: 'bar',
        data: chartData,
        options: { 
          responsive: true, 
          plugins: { legend: { display: false } } 
        }
      });
    },

    updateChart() {
      console.log('🔄 updateChart llamado', this.kpi, this.data);

      if (!this.chart) {
        console.warn('❌ Chart no existe todavía');
        return;
      }

      const newData = this.getChartData();
      console.log('Nuevos datos del chart:', newData);

      if (!newData.datasets[0].data.length) {
        console.warn('⚠️ No hay datos para mostrar');
      }

      this.chart.data.labels = newData.labels;
      this.chart.data.datasets[0].data = newData.datasets[0].data;
      this.chart.update();
    },

    getChartData() {
      if (!this.data.length) {
        console.warn('⚠️ data está vacío');
        return { labels: [], datasets: [{ data: [] }] };
      }

      // Mapeo de KPIs a propiedades reales de tus datos
      const kpiMap = {
        volumen: 'Volumen',
        gasto: 'Gasto',
        precio: 'Precio',
        eventos: 'Eventos',
        vehiculos: 'Vehiculos',
        distancia: 'Distancia'
      };

      const key = kpiMap[this.kpi];
      if (!key) {
        console.warn(`⚠️ No se encontró la propiedad para KPI "${this.kpi}"`);
        return { labels: [], datasets: [{ data: [] }] };
      }

      const labels = this.data.map((row, i) => row.Fecha || `Fila ${i+1}`);
      const values = this.data.map(row => Number(row[key]) || 0);

      console.log('🔍 row ejemplo:', this.data[0], 'KPI actual:', this.kpi);
      console.log('📊 Generando chartData', labels, values);

      return {
        labels,
        datasets: [{
          label: this.kpi,
          data: values,
          backgroundColor: '#3b82f6'
        }]
      };
    }
  }
};
</script>
