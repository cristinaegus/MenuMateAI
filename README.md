# MenuMate AI - Planificador Semanal de Menús Inteligente

## Descripción General
**MenuMate AI** es una aplicación web moderna diseñada para facilitar la organización de menús semanales. Combina una interfaz de usuario intuitiva con la potencia de la Inteligencia Artificial (Google Gemini) para automatizar la creación de dietas variadas y permite exportar la planificación final en formato PDF listo para imprimir.

---

## Funcionalidades Principales

### 1. Planificación Semanal Interactiva
- **Vista de Cuadrícula**: Visualización clara de los 7 días de la semana (Lunes a Domingo).
- **Categorías de Comidas**: Soporte para Desayuno, Almuerzo y Cena por defecto.
- **Gestión Visual**: Interfaz limpia para añadir o eliminar platos con un solo clic.

### 2. Integración con Inteligencia Artificial (Gemini)
- **Generación Automática**: Capacidad para generar un menú completo para toda la semana basado en preferencias del usuario (ej. "Dieta Mediterránea", "Bajo en carbohidratos").
- **Sugerencias de Platos**: Asistente en el modal de selección que sugiere 3 opciones creativas basadas en un ingrediente o tipo de comida.

### 3. Exportación a PDF
- **Generación de Documentos**: Convierte el estado actual del menú en un archivo PDF descargable.
- **Formato de Tabla**: Utiliza `jspdf-autotable` para organizar los datos en una tabla profesional con encabezados, filas alternas y fecha de generación, ideal para pegar en la nevera.

### 4. Gestión de Biblioteca de Platos
- **Historial Local**: La aplicación recuerda los platos añadidos o generados durante la sesión para facilitar su reutilización mediante un buscador en el modal de selección.

---

## Estructura del Proyecto

El proyecto está construido con **React**, **TypeScript** y **Tailwind CSS**. A continuación se detalla la responsabilidad de cada archivo clave:

### Archivos Raíz
- **`App.tsx`**: 
  - Es el componente "cerebro" de la aplicación.
  - Gestiona el estado global `weekPlan` (el menú actual) y `dishLibrary` (historial de platos).
  - Coordina la comunicación entre la visualización (Grid), la edición (Modal) y los servicios externos (AI/PDF).
- **`types.ts`**: 
  - Define las interfaces TypeScript (`Dish`, `DayPlan`, `MealType`) que garantizan la consistencia de los datos en toda la aplicación.
- **`index.html`**: 
  - Punto de entrada HTML con la configuración de Tailwind CSS (vía CDN para desarrollo rápido) y la fuente 'Inter'.
- **`metadata.json`**:
  - Configuración de metadatos de la aplicación y permisos.

### Componentes (`/components`)
- **`MenuGrid.tsx`**: 
  - Componente de presentación que renderiza la parrilla de días.
  - Recibe el plan semanal y expone eventos `onAddDish` y `onRemoveDish`.
- **`DishModal.tsx`**: 
  - Ventana modal compleja para la selección de platos.
  - Contiene tres sub-secciones: Entrada Manual, Sugerencias IA y Selección desde Historial/Búsqueda.
- **`PDFExporter.tsx`**: 
  - Botón lógico que encapsula la librería `jspdf`.
  - Transforma el array de objetos `DayPlan` en una estructura de matriz compatible con `autoTable` para generar el PDF.

### Servicios (`/services`)
- **`geminiService.ts`**: 
  - Módulo de comunicación con la API de Google Gemini (`@google/genai`).
  - **`generateWeeklyMenu`**: Envía un prompt estructurado para recibir un JSON con el plan de 7 días.
  - **`suggestDish`**: Solicita sugerencias breves de platos individuales.
  - Utiliza `responseMimeType: "application/json"` para asegurar respuestas parseables.

---

## Tecnologías Utilizadas

| Tecnología | Propósito |
|------------|-----------|
| **React 19** | Biblioteca principal de UI. |
| **TypeScript** | Tipado estático y robustez del código. |
| **Tailwind CSS** | Estilizado moderno y responsive. |
| **Google GenAI SDK** | Conexión con modelos Gemini Flash 2.5. |
| **jsPDF & AutoTable** | Generación de PDFs en el cliente. |
| **Lucide React** | Iconografía vectorizada (SVG). |

## Flujo de Datos Típico

1. El usuario abre la app y ve una cuadrícula vacía.
2. Clic en "Generar Menú Automático" -> `App.tsx` llama a `geminiService.ts`.
3. Gemini devuelve un JSON -> `App.tsx` actualiza el estado `weekPlan`.
4. El usuario modifica un plato manualmente -> Abre `DishModal.tsx` -> Selecciona plato -> `App.tsx` actualiza el día específico.
5. El usuario hace clic en "Descargar PDF" -> `PDFExporter.tsx` lee el estado actual y genera el archivo.
