<template>
  <div class="p-4 mb-6 border rounded bg-white shadow">
    <form @submit.prevent="uploadFile" class="flex flex-col gap-4">
      <input
        type="file"
        ref="fileInput"
        @change="handleFileChange"
        accept=".xlsx"
        multiple
        class="border p-2"
      />
      <button
        type="submit"
        :disabled="!selectedFiles.length || uploading"
        class="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded disabled:opacity-50"
      >
        {{ uploading ? 'Subiendo...' : 'Subir Archivos Excel' }}
      </button>
    </form>

    <div v-if="message" class="mt-4 text-green-600 font-semibold">
      {{ message }}
    </div>
    <div v-if="error" class="mt-4 text-red-600 font-semibold">
      {{ error }}
    </div>
  </div>
</template>

<script>
export default {
  name: "FileUploader",
  emits: ["uploaded"],
  data() {
    return {
      selectedFiles: [],
      uploading: false,
      message: '',
      error: ''
    };
  },
  methods: {
    handleFileChange(event) {
      this.selectedFiles = Array.from(event.target.files);
    },
    async uploadFile() {
      if (!this.selectedFiles.length) return;

      this.uploading = true;
      this.message = '';
      this.error = '';

      const formData = new FormData();
      this.selectedFiles.forEach(file => {
        formData.append('files', file);
      });

      try {
        const response = await fetch('http://localhost:3001/upload', {
          method: 'POST',
          body: formData
        });

        const result = await response.json();

        if (response.ok) {
          this.message = 'Archivos subidos y procesados correctamente.';
          this.$emit('uploaded', result.files);
          this.$refs.fileInput.value = '';
          this.selectedFiles = [];
        } else {
          this.error = result.error || 'Error subiendo archivos.';
        }
      } catch (err) {
        this.error = 'Error conectando al servidor.';
      } finally {
        this.uploading = false;
      }
    }
  }
};
</script>

<style scoped>
</style>