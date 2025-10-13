<template>
  <div class="w-full h-full">
    <canvas ref="chartCanvas" class="w-full h-full"></canvas>
  </div>
</template>

<script>
import { Chart, registerables } from "chart.js";
import { ref, watch, nextTick } from "vue";
import { isDarkMode } from '../theme'; // ⚡ estado global dark mode

Chart.register(...registerables);

export default {
  name: "KpiChartPrecio",
  props: { data: { type: Array, required: true } },
  setup(props) {
    const chartCanvas = ref(null);
    let chart = null;

    const renderChart = () => {
      if (!chartCanvas.value || !props.data.length) return;

      const diasUnicos = [...new Set(props.data.map(d => d.Fecha))];
      const agruparPor = diasUnicos.length <= 31 ? 'dia' : 'mes';

      const grouped = {};
      props.data.forEach(d => {
        const precio = Number(d.Precio || 0);
        let key;
        if (agruparPor === 'dia') key = d.Fecha;
        else {
          const [dStr, mStr, yStr] = d.Fecha.split('-');
          key = `${mStr}-${yStr}`;
        }

        if (!grouped[key]) grouped[key] = { sum: 0, count: 0 };
        grouped[key].sum += precio;
        grouped[key].count += 1;
      });

      const sortedKeys = Object.keys(grouped).sort((a, b) => {
        const parseDate = key => key.includes('-')
          ? (key.split('-')[0].length === 4
             ? new Date(key.split('-')[0], key.split('-')[1]-1, 1)
             : new Date(key.split('-')[2], key.split('-')[1]-1, key.split('-')[0]))
          : new Date(key);
        return parseDate(a) - parseDate(b);
      });

      const values = sortedKeys.map(k => (grouped[k].sum / grouped[k].count).toFixed(2));

      if (chart) {
        chart.data.labels = sortedKeys;
        chart.data.datasets[0].data = values;

        const textColor = isDarkMode.value ? '#fff' : '#000';
        const gridColor = isDarkMode.value ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.1)';

        chart.options.scales.x.ticks.color = textColor;
        chart.options.scales.y.ticks.color = textColor;
        chart.options.scales.x.grid.color = gridColor;
        chart.options.scales.y.grid.color = gridColor;

        chart.update();
        return;
      }

      chart = new Chart(chartCanvas.value.getContext("2d"), {
        type: "line",
        data: { labels: sortedKeys, datasets: [{ label: "Precio", data: values, borderColor: "#10b981", backgroundColor: "rgba(16,185,129,0.2)", tension: 0.3, fill: true }] },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { ticks: { maxRotation: 45, minRotation: 45, color: isDarkMode.value ? '#fff' : '#000' }, grid: { color: isDarkMode.value ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.1)' } },
            y: { ticks: { color: isDarkMode.value ? '#fff' : '#000' }, grid: { color: isDarkMode.value ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.1)' } }
          }
        }
      });
    };

    nextTick(() => renderChart());
    watch(() => props.data, () => nextTick(() => renderChart()), { deep: true });
    watch(isDarkMode, () => { if (chart) renderChart(); });

    return { chartCanvas };
  }
};
</script>

