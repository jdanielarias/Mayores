# JEI Kankuamo — Sistema de Registro de Casos

Sistema de digitalización del registro de casos de desarmonía para la **Jurisdicción Especial Indígena (JEI)** del **Consejo Local de Mayores** de la comunidad indígena Kankuamo de Atánquez, Cesar, Colombia.

## Stack tecnológico

| Capa       | Tecnología                          |
|------------|-------------------------------------|
| Frontend   | React 18 + Vite + Tailwind CSS      |
| Backend    | Node.js + Express.js                |
| Base datos | MongoDB Atlas + Mongoose            |
| Auth       | JWT + bcryptjs                      |

## Requisitos previos

- Node.js >= 18
- Cuenta en [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) con un cluster creado

## Instalación

### 1. Clonar e instalar dependencias

```bash
# Instalar dependencias del servidor
cd server
npm install

# Instalar dependencias del cliente
cd ../client
npm install
```

### 2. Configurar variables de entorno

Edita el archivo `server/.env` con tus credenciales reales:

```env
MONGODB_URI=mongodb+srv://<usuario>:<password>@cluster0.mongodb.net/jei-atanquez?retryWrites=true&w=majority
JWT_SECRET=cambia_este_secreto_en_produccion
PORT=3001
```

> Obtén la cadena de conexión desde **MongoDB Atlas → Connect → Drivers**.

## Correr el proyecto

### Servidor (puerto 3001)

```bash
cd server
npm run dev
```

### Cliente (puerto 5173)

```bash
cd client
npm run dev
```

Abre `http://localhost:5173` en el navegador.

## Verificar la API

```bash
curl http://localhost:3001/api/health
# { "status": "ok", "sistema": "JEI Kankuamo Atánquez" }
```

## Estructura del proyecto

```
jei-atanquez/
├── client/                  # React + Vite
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
└── server/                  # Node + Express
    ├── config/
    │   └── db.js            # Conexión MongoDB
    ├── models/              # Modelos Mongoose
    ├── routes/              # Rutas Express
    ├── middleware/          # Middleware JWT, etc.
    ├── index.js             # Entrada del servidor
    ├── .env                 # Variables de entorno (no subir a git)
    └── package.json
```
