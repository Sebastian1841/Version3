# Imagen base
FROM node:18

# Directorio de trabajo
WORKDIR /app

# Copiar package.json y package-lock.json
COPY package*.json ./

# Instalar dependencias
RUN npm install

# Copiar el resto del proyecto
COPY . .

# Exponer puerto de Vite
EXPOSE 5173

# Comando para correr el frontend
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "5173"]
