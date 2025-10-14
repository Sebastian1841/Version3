<template>
  <div class="w-full h-full">
    <canvas ref="chartCanvas" class="w-full h-full"></canvas>
  </div>
</template>

<script>
import { Chart, registerables } from "chart.js";
import { nextTick, watch, ref } from "vue";
import { isDarkMode } from '../theme'; // ⚡ estado global dark mode

Chart.register(...registerables);

export default {
  name: "KpiChartDistancia",
  props: { data: { type: Array, required: true } },
  setup(props) {
    const chartCanvas = ref(null);
    let chart = null;

    const renderChart = () => {
      if (!chartCanvas.value || !props.data.length) return;

      // Agrupar por día o mes
      const grouped = {};
      const diasUnicos = [...new Set(props.data.map(d => d.Fecha))];
      const agruparPor = diasUnicos.length <= 31 ? 'dia' : 'mes';

      props.data.forEach(d => {
        const odo = parseFloat(d.Odómetro);
        if (!isNaN(odo)) {
          let key;
          if (agruparPor === 'dia') key = d.Fecha;
          else {
            const [dStr, mStr, yStr] = d.Fecha.split('-');
            key = `${mStr}-${yStr}`;
          }
          if (!grouped[key]) grouped[key] = [];
          grouped[key].push(odo);
        }
      });

      const sortedKeys = Object.keys(grouped).sort((a, b) => {
        const parseDate = key => {
          if (key.includes('-')) {
            const parts = key.split('-');
            return parts[0].length === 4
              ? new Date(parts[0], parts[1]-1, 1)
              : new Date(parts[2], parts[1]-1, parts[0]);
          }
          return new Date(key);
        };
        return parseDate(a) - parseDate(b);
      });

      const values = sortedKeys.map(k => {
        const arr = grouped[k];
        const minOdo = Math.min(...arr);
        return parseFloat((Math.max(...arr) - minOdo).toFixed(1));
      });

      // Función para actualizar colores según dark mode
      const updateColors = () => {
        if (!chart) return;
        const textColor = isDarkMode.value ? '#fff' : '#000';
        const gridColor = isDarkMode.value ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.1)';

        chart.options.scales.x.ticks.color = textColor;
        chart.options.scales.y.ticks.color = textColor;
        chart.options.scales.x.grid.color = gridColor;
        chart.options.scales.y.grid.color = gridColor;
        chart.update();
      };

      // Si ya existe gráfico, actualizamos datos
      if (chart) {
        chart.data.labels = sortedKeys;
        chart.data.datasets[0].data = values;
        updateColors();
        chart.update();
        return;
      }

      // Crear gráfico nuevo
      chart = new Chart(chartCanvas.value.getContext("2d"), {
        type: "line",
        data: {
          labels: sortedKeys,
          datasets: [{
            label: "Distancia",
            data: values,
            borderColor: "#f97316",
            backgroundColor: "rgba(249,115,22,0.2)",
            tension: 0.3,
            fill: true
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: {
              ticks: {
                maxRotation: 45,
                minRotation: 45,
                color: isDarkMode.value ? '#fff' : '#000',
                callback: function (val, index) {
                  return sortedKeys.length > 10
                    ? (index % 2 === 0 ? this.getLabelForValue(val) : '')
                    : this.getLabelForValue(val);
                }
              },
              grid: { color: isDarkMode.value ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.1)' }
            },
            y: { 
              ticks: { color: isDarkMode.value ? '#fff' : '#000' },
              grid: { color: isDarkMode.value ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.1)' }
            }
          }
        }
      });

      updateColors();
    };

    // Montar gráfico al inicializar
    nextTick(() => renderChart());

    // Redibujar si cambian los datos
    watch(() => props.data, () => nextTick(() => renderChart()), { deep: true });

    // Watch para dark mode
    watch(isDarkMode, () => {
      if (chart) {
        chart.options.scales.x.ticks.color = isDarkMode.value ? '#fff' : '#000';
        chart.options.scales.y.ticks.color = isDarkMode.value ? '#fff' : '#000';
        chart.options.scales.x.grid.color = isDarkMode.value ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.1)';
        chart.options.scales.y.grid.color = isDarkMode.value ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.1)';
        chart.update();
      }
    });

    return { chartCanvas };
  }
};
</script>

<style scoped></style>
