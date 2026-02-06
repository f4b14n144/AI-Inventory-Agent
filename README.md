# AI Inventory Agent

Sistema de inventario inteligente que utiliza **Inteligencia Artificial (Google Gemini)** para escanear y analizar productos automáticamente mediante visión por computadora.

## Autores

- **Fabian Mendoza**
- **Jose Abad**
- **Joseph Wellesley**

## Descripcion

Este proyecto implementa un agente de IA para gestión de inventario que permite:

- **Escaneo inteligente de productos**: Captura imágenes del frente y reverso del producto, y la IA extrae automáticamente nombre, marca, contenido, descripción y datos nutricionales.
- **Dashboard en tiempo real**: Visualización de estadísticas del inventario.
- **Búsqueda semántica**: Encuentra productos usando lenguaje natural.
- **CRUD completo**: Crear, leer, actualizar y eliminar productos.

## Tecnologias

### Backend
- **Python 3.11+**
- **FastAPI** - Framework web async de alto rendimiento
- **Strawberry GraphQL** - API GraphQL moderna
- **SQLAlchemy 2.0** - ORM async
- **SQLite** - Base de datos embebida
- **LangChain + Google Gemini** - Agente de IA para análisis de imágenes
- **Pydantic** - Validación de datos
- **Uvicorn** - Servidor ASGI

### Frontend
- **React 19** - Biblioteca UI
- **Vite** - Build tool ultrarrápido
- **Axios** - Cliente HTTP
- **react-webcam** - Captura de cámara
- **Lucide React** - Iconos

## Arquitectura

```
AI-Inventory-Agent/
├── business_backend/           # Backend Python
│   ├── agent/                  # Agente IA (Gemini)
│   │   └── ai_agent.py         # Análisis de imágenes con LLM
│   ├── api/
│   │   ├── rest/               # Endpoints REST
│   │   │   ├── scan.py         # POST /api/v1/scan
│   │   │   └── inventory.py    # CRUD inventario
│   │   └── graphql/            # API GraphQL
│   │       ├── queries.py      # Consultas
│   │       ├── mutations.py    # Mutaciones
│   │       └── types.py        # Tipos GraphQL
│   ├── database/
│   │   └── models/             # Modelos SQLAlchemy
│   ├── config/                 # Configuración
│   └── main.py                 # Punto de entrada
├── frontend/                   # Frontend React
│   ├── src/
│   │   ├── components/
│   │   │   ├── Dashboard.jsx   # Panel principal
│   │   │   ├── CameraCapture.jsx # Captura de cámara
│   │   │   ├── InventoryList.jsx # Lista de productos
│   │   │   └── Sidebar.jsx     # Navegación
│   │   └── services/
│   │       ├── api.js          # Cliente REST
│   │       └── graphql.js      # Cliente GraphQL
│   └── package.json
├── start.py                    # Script de inicio (Python)
├── iniciar.bat                 # Script de inicio (Windows)
└── requirements.txt            # Dependencias Python
```

## Instalacion

### Prerrequisitos

- Python 3.11 o superior
- Node.js 20 o superior
- API Key de Google Gemini

### Configuracion

1. **Clonar el repositorio**
   ```bash
   git clone https://github.com/f4b14n144/AI-Inventory-Agent.git
   cd AI-Inventory-Agent
   ```

2. **Configurar API Key de Gemini**

   Crear archivo `.env` en la raíz:
   ```env
   GEMINI_API_KEY=tu-api-key-de-gemini
   ```

3. **Instalar dependencias**
   ```bash
   # Backend
   pip install -r requirements.txt

   # Frontend
   cd frontend && npm install
   ```

## Uso

### Inicio Rapido (Recomendado)

**Windows:**
```bash
iniciar.bat
```

**Python (multiplataforma):**
```bash
python start.py
```

### Inicio Manual

**Backend:**
```bash
python -m business_backend.main --port 9000 --host 0.0.0.0
```

**Frontend:**
```bash
cd frontend && npm run dev
```

### URLs

| Servicio | URL |
|----------|-----|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:9000 |
| API Docs (Swagger) | http://localhost:9000/docs |
| GraphQL Playground | http://localhost:9000/graphql |

## API Endpoints

### REST API

| Metodo | Endpoint | Descripcion |
|--------|----------|-------------|
| `POST` | `/api/v1/scan` | Escanear producto con IA |
| `GET` | `/api/v1/inventory` | Listar productos |
| `POST` | `/api/v1/inventory/search` | Búsqueda semántica |
| `PUT` | `/api/v1/products/{id}` | Actualizar producto |
| `DELETE` | `/api/v1/products/{id}` | Eliminar producto |

### GraphQL

```graphql
# Consultas
query {
  dashboardStats {
    totalProducts
    scannedToday
    pendingReview
  }

  scannedProducts {
    id
    name
    brand
    status
  }
}

# Mutaciones
mutation {
  createProduct(input: {
    name: "Producto"
    brand: "Marca"
    quantity: 1
  }) {
    id
    name
  }
}
```

## Flujo de Escaneo

```
1. Usuario captura imagen frontal del producto
2. Usuario captura imagen trasera (etiqueta nutricional)
3. Sistema envía imágenes al agente IA (Gemini)
4. Gemini analiza y extrae:
   - Nombre del producto
   - Marca
   - Contenido neto
   - Descripción
   - Datos nutricionales completos
5. Datos se guardan en SQLite
6. Usuario puede editar y confirmar
```

## Capturas de Pantalla

### Dashboard
Vista principal con estadísticas del inventario en tiempo real.

### Escaneo de Producto
Interfaz de captura con cámara para escanear productos.

### Lista de Inventario
Tabla con todos los productos escaneados y sus detalles.

## Licencia

Este proyecto fue desarrollado como proyecto académico.

---

Desarrollado con inteligencia artificial por **Fabian Mendoza**, **Jose Abad** y **Joseph Wellesley**.
