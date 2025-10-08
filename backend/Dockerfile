FROM node:18

WORKDIR /app

COPY package*.json ./
RUN npm install

# Instalar Ollama CLI
RUN curl -fsSL https://ollama.com/install.sh | sh

COPY . .

CMD ["sh", "./start.sh"]
