# Premazon Monitor Pro

Aplicação web para monitoramento de Central de Concreto via Modbus TCP (Delta DVP-SE).

## Estrutura

- **Frontend**: React (Porta 3000)
- **Backend**: Python/Flask (Porta 5000)
- **Hardware**: CLP Delta (IP 192.168.1.5)

## Como Rodar

### 1. Iniciar o Backend (Servidor de Comunicação)
Este servidor conecta ao CLP e disponibiliza os dados para o site.

1. Instale o Python.
2. Abra o terminal na pasta do projeto.
3. Instale as dependências:
   ```bash
   pip install -r requirements.txt
   ```
4. Inicie o servidor:
   ```bash
   python server.py
   ```
   *Mantenha este terminal aberto.*

### 2. Iniciar o Frontend (Interface Web)

1. Abra um **novo** terminal na pasta do projeto.
2. Instale as dependências do site:
   ```bash
   npm install
   ```
3. Inicie o site:
   ```bash
   npm start
   ```
4. O navegador abrirá automaticamente em `http://localhost:3000`.

## Acesso Remoto

Para acessar de outros computadores (casa, escritório):
1. Instale o **Tailscale** no computador da fábrica e no computador remoto.
2. Use o IP do Tailscale (ex: `100.x.y.z`) para acessar: `http://100.x.y.z:3000`.

