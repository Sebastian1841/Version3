<template>
  <div class="overflow-x-auto p-4 border rounded-xl bg-white dark:bg-gray-800 dark:border-gray-700 shadow transition-colors duration-300 max-w-[7000px] lg:max-w-4xl mx-auto">
    <!-- Search Input -->
    <input
      type="text"
      v-model="search"
      placeholder="Buscar..."
      class="border dark:border-gray-600 rounded-lg text-sm p-2 mb-4 w-full bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-300 transition-colors duration-300"
    />

    <!-- Tabla con scroll vertical limitado -->
    <div class="max-h-[400px] overflow-y-auto max-w-[10000px] overflow-x-auto rounded-lg">
      <table class="w-full table-auto border border-gray-300 dark:border-gray-700 text-sm transition-colors duration-300">
        <thead class="bg-[#102372] dark:bg-[#102372] sticky top-0 z-10 text-gray-100">
          <tr>
            <th
              v-for="col in localColumns"
              :key="col"
              class="text-left font-semibold py-2 px-3 border-b border-gray-300 dark:border-gray-600 cursor-pointer hover:bg-[#ff6600] dark:hover:bg-[#ff6600] transition-colors duration-200"
              @click="sortBy(col)"
            >
              <span>{{ col }}</span>
              <span v-if="sortColumn === col" class="ml-1">
                {{ sortAsc ? '▲' : '▼' }}
              </span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(row, idx) in sortedData"
            :key="idx"
            class="hover:bg-gray-50 dark:hover:bg-gray-700 border-b dark:border-gray-600"
          >
            <td
              v-for="col in localColumns"
              :key="col + idx"
              class="py-1 px-3 text-gray-800 dark:text-gray-100"
            >
              {{ row[col] }}
            </td>
          </tr>
          <tr v-if="sortedData.length === 0">
            <td
              :colspan="localColumns.length"
              class="text-center py-4 text-gray-500 dark:text-gray-400"
            >
              No hay datos
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>


<script>
export default {
  name: "DataTable",
  props: {
    data: {
      type: Array,
      required: true,
    },
    columns: {
      type: Array,
      required: true,
    },
  },
  data() {
    return {
      search: "",
      sortColumn: null,
      sortAsc: true,
      localColumns: [...this.columns],
    };
  },
  watch: {
    columns(newCols) {
      this.localColumns = [...newCols];
    },
  },
  computed: {
    filteredData() {
      if (!this.search) return this.data;
      const term = this.search.toLowerCase();
      return this.data.filter((row) =>
        this.localColumns.some((col) =>
          String(row[col]).toLowerCase().includes(term)
        )
      );
    },
    sortedData() {
      const rows = [...this.filteredData];
      if (!this.sortColumn) return rows;
      return rows.sort((a, b) => {
        const va = a[this.sortColumn];
        const vb = b[this.sortColumn];

        // numérico
        const na = parseFloat(va);
        const nb = parseFloat(vb);
        if (!isNaN(na) && !isNaN(nb)) {
          return this.sortAsc ? na - nb : nb - na;
        }

        // texto
        const sa = String(va).toLowerCase();
        const sb = String(vb).toLowerCase();
        if (sa < sb) return this.sortAsc ? -1 : 1;
        if (sa > sb) return this.sortAsc ? 1 : -1;
        return 0;
      });
    },
  },
  methods: {
    sortBy(column) {
      if (this.sortColumn === column) {
        this.sortAsc = !this.sortAsc;
      } else {
        this.sortColumn = column;
        this.sortAsc = true;
      }
    },
  },
};
</script>

<style scoped>
/* encabezado sticky */

</style>
