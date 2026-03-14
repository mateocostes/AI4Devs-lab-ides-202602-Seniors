# Agente: Chatbot AI Used Claude 4.6 Sonnet In VS-Code IDE

# 1. Prompt inicial
Separame y detallame de manera extensa cada una de las tareas solicitadas en la historia de usuario y luego generame un prompt por cada una, que planifique y desarrolle las mismas.
Esta es la historia de usuario que hay que trabajar: Añadir Candidato al Sistema Como reclutador, Quiero tener la capacidad de añadir candidatos al sistema ATS, Para que pueda gestionar sus datos y procesos de selección de manera eficiente.
Criterios de Aceptación: Accesibilidad de la función: Debe haber un botón o enlace claramente visible para añadir un nuevo candidato desde la página principal del dashboard del reclutador.
Formulario de ingreso de datos: Al seleccionar la opción de añadir candidato, se debe presentar un formulario que incluya los campos necesarios para capturar la información del candidato como nombre, apellido, correo electrónico, teléfono, dirección, educación y experiencia laboral.
Validación de datos: El formulario debe validar los datos ingresados para asegurar que son completos y correctos. Por ejemplo, el correo electrónico debe tener un formato válido y los campos obligatorios no deben estar vacíos.
Carga de documentos: El reclutador debe tener la opción de cargar el CV del candidato en formato PDF o DOCX. Confirmación de añadido: Una vez completado el formulario y enviada la información, debe aparecer un mensaje de confirmación indicando que el candidato ha sido añadido exitosamente al sistema.
Errores y manejo de excepciones: En caso de error (por ejemplo, fallo en la conexión con el servidor), el sistema debe mostrar un mensaje adecuado al usuario para informarle del problema.
Accesibilidad y compatibilidad: La funcionalidad debe ser accesible y compatible con diferentes dispositivos y navegadores web.
Notas: La interfaz debe ser intuitiva y fácil de usar para minimizar el tiempo de entrenamiento necesario para los nuevos reclutadores.
Considerar la posibilidad de integrar funcionalidades de autocompletado para los campos de educación y experiencia laboral, basados en datos preexistentes en el sistema.

Tareas Técnicas:
Implementar la interfaz de usuario para el formulario de añadir candidato.
Desarrollar el backend necesario para procesar la información ingresada en el formulario.
Asegurar la seguridad y privacidad de los datos del candidato.

Dame la planificacion planteada en un archivo con el nombre prompts.md en el root del proyecto.

# 2. Con el prompt anterior se genero el archivo de prompts.md que se puede ver a continuacion.

# Planificación de Prompts — Historia de Usuario: Añadir Candidato al Sistema ATS

## Contexto del Proyecto

**Stack tecnológico:**
- **Backend:** Node.js + Express + TypeScript + Prisma ORM + PostgreSQL (puerto 3010)
- **Frontend:** React 18 + TypeScript (Create React App, puerto 3000)
- **Base de datos:** PostgreSQL (gestionada vía Prisma)
- **Infraestructura:** Docker Compose disponible

**Estado actual del proyecto:**
- El backend expone un único endpoint `GET /` que devuelve "Hola LTI!".
- El schema de Prisma sólo tiene el modelo `User`.
- El frontend es el scaffold por defecto de Create React App.
- No existe ninguna funcionalidad de candidatos todavía.

---

## Desglose de Tareas

A continuación se detallan todas las tareas derivadas de los criterios de aceptación y de las tareas técnicas definidas en la historia de usuario. Cada tarea está descrita de forma extensa y acompañada de un prompt listo para ser ejecutado.

---

### TAREA 1 — Modelado de datos y migración de la base de datos para candidatos

**Descripción detallada:**

El sistema actualmente sólo tiene el modelo `User` en el schema de Prisma. Para poder almacenar candidatos es necesario diseñar e implementar un modelo de datos completo que refleje todos los campos requeridos por el formulario de la historia de usuario:

- **Datos personales:** nombre, apellido, correo electrónico (único), teléfono, dirección.
- **Educación:** lista de entradas con institución, título/grado, campo de estudio, fecha de inicio y fecha de fin.
- **Experiencia laboral:** lista de entradas con empresa, cargo, descripción, fecha de inicio y fecha de fin.
- **Documentos:** referencia al archivo CV (nombre original, ruta de almacenamiento, tipo MIME).

El modelo debe estar normalizado: la educación y la experiencia laboral deben ser modelos relacionados (tablas separadas con clave foránea al candidato), permitiendo múltiples entradas por candidato.

Una vez definido el schema, se debe generar y aplicar la migración con Prisma (`prisma migrate dev`), y regenerar el cliente Prisma.

**Criterios de completitud:**
- Schema de Prisma actualizado con los modelos `Candidate`, `Education`, `WorkExperience` y `Resume`.
- Migración SQL generada y aplicada correctamente.
- Cliente Prisma regenerado y sin errores de tipo en TypeScript.

---

**PROMPT 1:**

```
Eres un experto en diseño de bases de datos relacionales y en el uso de Prisma ORM con PostgreSQL y TypeScript.

## Contexto
Estás trabajando en un sistema ATS (Applicant Tracking System). El proyecto usa:
- Prisma ORM 5.x con PostgreSQL
- TypeScript 4.9
- El archivo de schema está en `backend/prisma/schema.prisma`
- El modelo actual solo tiene `User` (id, email, name)

## Objetivo
Diseña e implementa el modelo de datos completo para gestionar candidatos en el sistema ATS.

## Requisitos del modelo

### Modelo `Candidate`
Campos obligatorios:
- id (autoincrement, PK)
- firstName (String, requerido)
- lastName (String, requerido)
- email (String, único, requerido)
- phone (String, opcional)
- address (String, opcional)
- createdAt (DateTime, default now())
- updatedAt (DateTime, updatedAt)

Relaciones:
- educations: Education[] (1 candidato → N entradas de educación)
- workExperiences: WorkExperience[] (1 candidato → N experiencias laborales)
- resumes: Resume[] (1 candidato → N documentos CV)

### Modelo `Education`
- id (autoincrement, PK)
- institution (String, requerido)
- degree (String, requerido) — ej: "Licenciatura", "Máster", "Doctorado"
- fieldOfStudy (String, requerido) — ej: "Ingeniería Informática"
- startDate (DateTime, requerido)
- endDate (DateTime, opcional — null si está en curso)
- candidateId (FK → Candidate)

### Modelo `WorkExperience`
- id (autoincrement, PK)
- company (String, requerido)
- position (String, requerido)
- description (String, opcional)
- startDate (DateTime, requerido)
- endDate (DateTime, opcional — null si es trabajo actual)
- candidateId (FK → Candidate)

### Modelo `Resume`
- id (autoincrement, PK)
- filePath (String, requerido) — ruta relativa en el servidor
- fileType (String, requerido) — "application/pdf" o "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
- uploadedAt (DateTime, default now())
- candidateId (FK → Candidate)

## Tareas a realizar

1. Actualiza `backend/prisma/schema.prisma` añadiendo los cuatro modelos descritos manteniendo el modelo `User` existente.

2. Proporciona el comando exacto para generar la migración con el nombre `add_candidate_models`.

3. Proporciona el comando para regenerar el cliente Prisma.

4. Verifica que el schema es sintácticamente válido describiendo cualquier decisión de diseño tomada (cascade delete, índices, etc.).

5. Indica si se necesita algún cambio en `backend/package.json` o en la configuración existente.

Responde con el contenido completo del schema actualizado y los comandos a ejecutar en orden.
```

---

### TAREA 2 — Servicio y repositorio backend para la gestión de candidatos

**Descripción detallada:**

Una vez que el modelo de datos existe, hay que construir la capa de lógica de negocio del backend. Siguiendo una arquitectura por capas, se necesita:

- **Capa de repositorio (`candidateRepository`):** responsable de todas las operaciones de base de datos sobre candidatos usando el cliente Prisma. Incluye: crear candidato con sus relaciones (educación, experiencia), buscar por ID, buscar por email, listar todos.
- **Capa de servicio (`candidateService`):** contiene la lógica de negocio: validar que no exista un candidato con el mismo email antes de crear, mapear los DTOs de entrada a los modelos de Prisma, lanzar errores tipados cuando corresponda.
- **DTOs (Data Transfer Objects):** interfaces TypeScript que definen la forma de los datos de entrada (`CreateCandidateDto`) y de salida (`CandidateResponseDto`).

Esta separación garantiza que el controlador HTTP no contenga lógica de negocio y que el repositorio sea fácilmente testeable de forma unitaria con mocks.

**Criterios de completitud:**
- Archivo `backend/src/candidate/candidateRepository.ts` con funciones `createCandidate`, `findCandidateById`, `findCandidateByEmail`.
- Archivo `backend/src/candidate/candidateService.ts` con función `addCandidate` que orqueste validaciones y persistencia.
- Archivo `backend/src/candidate/candidateDto.ts` con las interfaces `CreateCandidateDto` y `CandidateResponseDto`.
- Tests unitarios del servicio en `backend/src/tests/candidate.test.ts` con al menos: creación exitosa, email duplicado.

---

**PROMPT 2:**

```
Eres un experto en arquitectura de software backend con Node.js, Express, TypeScript y Prisma ORM.

## Contexto del proyecto
- Backend en `backend/src/index.ts` usando Express en puerto 3010
- Prisma client disponible (ya importado como `import prisma from '../index'` desde el archivo principal)
- Los modelos de Prisma ya existen: `Candidate`, `Education`, `WorkExperience`, `Resume`
- El proyecto usa Jest + Supertest para tests (configurado en `backend/jest.config.js`)
- TypeScript strict mode activo

## Objetivo
Implementa la capa de servicio y repositorio para la gestión de candidatos, siguiendo una arquitectura en capas limpia.

## Estructura de archivos a crear

```
backend/src/
  candidate/
    candidateDto.ts       # Interfaces TypeScript de entrada y salida
    candidateRepository.ts # Acceso a base de datos via Prisma
    candidateService.ts    # Lógica de negocio
  tests/
    candidateService.test.ts  # Tests unitarios del servicio
```

## Requisitos de implementación

### `candidateDto.ts`
Define:
- `CreateCandidateDto`: con todos los campos del formulario (firstName, lastName, email, phone?, address?, education[]?, workExperience[]?, resume?)
- `EducationDto`: campos de educación (institution, degree, fieldOfStudy, startDate, endDate?)
- `WorkExperienceDto`: campos de experiencia laboral (company, position, description?, startDate, endDate?)
- `CandidateResponseDto`: versión plana del candidato para las respuestas de la API (incluye id, firstName, lastName, email, relaciones anidadas)

### `candidateRepository.ts`
Implementa usando Prisma Client:
- `createCandidate(data: CreateCandidateDto): Promise<CandidateResponseDto>` — crea candidato con sus relaciones usando transacción Prisma
- `findCandidateById(id: number): Promise<CandidateResponseDto | null>`
- `findCandidateByEmail(email: string): Promise<CandidateResponseDto | null>`

### `candidateService.ts`
Implementa:
- `addCandidate(dto: CreateCandidateDto): Promise<CandidateResponseDto>`
  - Valida que el email no esté registrado; si existe lanza error con mensaje "El candidato ya existe"
  - Delega la persistencia al repositorio
  - Devuelve el candidato creado

### `candidateService.test.ts`
Escribe tests unitarios con Jest que:
- Mockeen el `candidateRepository` para aislar la lógica de servicio
- Cubran al menos:
  - Caso exitoso: candidato creado correctamente
  - Caso error: email duplicado lanza error con mensaje correcto
  - Caso error: datos de email con formato inválido

## Restricciones
- No uses `any` en TypeScript
- Usa `async/await`, no callbacks
- Los errores deben lanzarse como instancias de `Error` con mensajes descriptivos en español
- El repositorio debe importar el cliente Prisma de forma que pueda ser mockeado en tests

Proporciona el contenido completo de cada archivo.
```

---

### TAREA 3 — Endpoint REST para añadir candidatos y manejo de errores HTTP

**Descripción detallada:**

Con la capa de servicio lista, hay que exponerla mediante una API REST. Se necesita crear:

- **Router de candidatos (`candidateRoutes.ts`):** define las rutas específicas del recurso candidato bajo el prefijo `/candidates`.
- **Controlador (`candidateController.ts`):** recibe la petición HTTP, extrae el body, llama al servicio y construye la respuesta HTTP apropiada (201 Created en éxito, 400 Bad Request si los datos son inválidos, 409 Conflict si el email ya existe, 500 Internal Server Error para errores inesperados).
- **Middleware de validación (`validateCandidateInput.ts`):** valida el body de la petición antes de que llegue al controlador. Comprueba campos obligatorios, formato de email, que las fechas sean coherentes.
- **Registro del router en `index.ts`:** montar el router bajo `/api/candidates`.

La API debe seguir convenciones REST y devolver respuestas JSON consistentes con la forma `{ success: boolean, data?: any, error?: string }`.

**Criterios de completitud:**
- `POST /api/candidates` devuelve 201 con el candidato creado.
- `POST /api/candidates` con email duplicado devuelve 409.
- `POST /api/candidates` con campos inválidos devuelve 400 con mensajes de error descriptivos.
- Tests de integración con Supertest que validen los tres escenarios anteriores.

---

**PROMPT 3:**

```
Eres un experto en desarrollo de APIs REST con Node.js, Express y TypeScript.

## Contexto del proyecto
- Backend en `backend/src/index.ts` (Express, puerto 3010)
- La capa de servicio ya existe en `backend/src/candidate/candidateService.ts`
- La capa de repositorio ya existe en `backend/src/candidate/candidateRepository.ts`
- Los DTOs están definidos en `backend/src/candidate/candidateDto.ts`
- El proyecto usa Jest + Supertest para tests de integración

## Objetivo
Implementa el controlador HTTP, el router y el middleware de validación para el endpoint de candidatos, e intégralo en el servidor Express existente.

## Estructura de archivos a crear/modificar

```
backend/src/
  candidate/
    candidateController.ts     # Controlador HTTP
    candidateRoutes.ts         # Router Express
    validateCandidateInput.ts  # Middleware de validación
  index.ts                     # MODIFICAR: montar el router
  tests/
    candidateRoutes.test.ts    # Tests de integración con Supertest
```

## Requisitos de implementación

### `validateCandidateInput.ts`
Middleware Express que valide:
- `firstName` y `lastName`: requeridos, string no vacío
- `email`: requerido, formato válido (regex o librería validator)
- `phone`: opcional, si se proporciona debe tener al menos 7 dígitos
- `education[].institution`, `education[].degree`, `education[].fieldOfStudy`: requeridos si se provee el array
- `education[].startDate`: requerida, formato de fecha ISO válido
- Si hay errores, responder con HTTP 400 y body `{ success: false, errors: string[] }`

### `candidateController.ts`
Función `addCandidate(req, res, next)`:
- Llama a `candidateService.addCandidate(req.body)`
- En éxito: responde con HTTP 201 y `{ success: true, data: candidato }`
- Si el servicio lanza error "El candidato ya existe": responde HTTP 409 y `{ success: false, error: "El candidato ya existe" }`
- Para cualquier otro error: pasa al middleware de errores global con `next(err)`

### `candidateRoutes.ts`
Define un router Express con:
- `POST /` → [validateCandidateInput, addCandidateController]

### Modificación de `index.ts`
- Importa el router y móntalo en `app.use('/api/candidates', candidateRouter)`
- Asegúrate de que `app.use(express.json())` esté antes del router
- Mantén el middleware de errores global existente

### `candidateRoutes.test.ts`
Tests de integración con Supertest que cubran:
1. POST `/api/candidates` con datos válidos completos → 201 con el candidato en `data`
2. POST `/api/candidates` con email inválido → 400 con array de errores
3. POST `/api/candidates` con email duplicado → 409
4. POST `/api/candidates` sin firstName → 400
5. POST `/api/candidates` sin body → 400

Mockea `candidateService` para aislar los tests del controlador de la base de datos.

## Formato de respuesta API (consistente en todos los endpoints)
```json
// Éxito
{ "success": true, "data": { ...candidato } }

// Error de validación
{ "success": false, "errors": ["El email no tiene un formato válido"] }

// Error de negocio
{ "success": false, "error": "El candidato ya existe" }
```

## Restricciones
- No uses `any` en TypeScript
- El servidor Express exportado en `index.ts` como `export const app` debe seguir siendo testeable (sin cambiar esa exportación)
- Todas las respuestas de error deben tener mensajes en español

Proporciona el contenido completo de cada archivo nuevo y las líneas exactas a modificar en `index.ts`.
```

---

### TAREA 4 — Endpoint para carga de archivos CV (PDF/DOCX)

**Descripción detallada:**

La historia de usuario requiere que el reclutador pueda cargar el CV del candidato en formato PDF o DOCX. Esto implica:

- **Configuración de Multer:** middleware de Node.js para gestionar `multipart/form-data`. Se debe configurar el almacenamiento en disco (directorio `uploads/resumes/`), el filtro de tipos de archivo (sólo `application/pdf` y el tipo MIME de DOCX) y el límite de tamaño (ej. 5 MB).
- **Endpoint `POST /api/candidates/:id/resume`:** recibe el archivo, lo almacena en disco, guarda la referencia en la base de datos (modelo `Resume`) y devuelve la URL o ruta del archivo guardado.
- **Vinculación al candidato:** el archivo debe quedar asociado al candidato por su ID. Si el candidato no existe, debe devolver 404.
- **Seguridad:** validar que el archivo sea realmente del tipo declarado (no sólo por extensión), renombrar el archivo con un UUID para evitar colisiones y ataques por nombre de archivo.

**Criterios de completitud:**
- Directorio `backend/uploads/resumes/` creado (con `.gitkeep`).
- Endpoint funcional que acepta PDF y DOCX hasta 5 MB.
- Rechaza otros tipos de archivo con HTTP 400.
- Rechaza candidatos no existentes con HTTP 404.
- El nombre del archivo almacenado es un UUID + extensión original.

---

**PROMPT 4:**

```
Eres un experto en manejo de archivos con Node.js, Express, TypeScript y la librería Multer.

## Contexto del proyecto
- Backend Express en `backend/src/index.ts` (puerto 3010)
- Los modelos de Prisma incluyen `Resume` con campos: id, filePath, fileType, uploadedAt, candidateId
- El repositorio de candidatos en `backend/src/candidate/candidateRepository.ts` tiene `findCandidateById`
- Existe un router en `backend/src/candidate/candidateRoutes.ts`
- `multer` debe añadirse como dependencia

## Objetivo
Implementa la funcionalidad de carga de CV (archivos PDF y DOCX) asociados a un candidato existente.

## Tareas a realizar

### 1. Instalación de dependencias
Indica los comandos `npm install` necesarios para:
- `multer` y su tipo `@types/multer`
- `uuid` y su tipo `@types/uuid` (para generar nombres únicos de archivo)

### 2. Crea `backend/src/candidate/uploadConfig.ts`
Configura Multer con:
- **Storage:** `diskStorage` guardando en `backend/uploads/resumes/`
- **Filename:** `{uuid-v4}{extension-original}` (ej: `a3f2c1d4-...-b7e9.pdf`)
- **FileFilter:** acepta únicamente:
  - `application/pdf`
  - `application/vnd.openxmlformats-officedocument.wordprocessingml.document`
  - Para cualquier otro tipo: llama a `cb(new Error('Tipo de archivo no permitido'), false)`
- **Limits:** máximo 5 MB (`fileSize: 5 * 1024 * 1024`)
- Exporta el middleware `uploadResume` configurado para campo `resume` (archivo único)

### 3. Crea `backend/src/candidate/resumeController.ts`
Función `uploadCandidateResume(req, res, next)`:
- Extrae `id` de `req.params` y lo convierte a número
- Verifica que el candidato existe usando el repositorio; si no existe responde HTTP 404
- Si Multer rechazó el archivo (error de tipo o tamaño), responde HTTP 400 con mensaje descriptivo
- Si el archivo se subió correctamente:
  - Guarda en base de datos (modelo `Resume`): `filePath` = ruta relativa, `fileType` = `req.file.mimetype`, `candidateId` = id
  - Responde HTTP 201 con `{ success: true, data: { resumeId, filePath, fileType } }`

### 4. Modifica `backend/src/candidate/candidateRoutes.ts`
Añade la ruta:
- `POST /:id/resume` → [uploadResume middleware de Multer, uploadCandidateResume]
- El error de Multer debe capturarse correctamente (usa el patrón de callback de Multer con función wrappera si es necesario)

### 5. Crea `backend/uploads/resumes/.gitkeep`
Archivo vacío para que el directorio se incluya en git.

### 6. Añade a `.gitignore` (si existe) o indica que se añada:
```
backend/uploads/resumes/*
!backend/uploads/resumes/.gitkeep
```

### 7. Tests
Escribe tests para el endpoint de carga que verifiquen:
- Subida exitosa de un PDF → 201
- Subida de un archivo de tipo no permitido → 400
- Candidato inexistente → 404

## Restricciones
- La ruta `filePath` almacenada en BD debe ser relativa (ej: `uploads/resumes/uuid.pdf`), no absoluta
- Nunca confíes sólo en la extensión del archivo; usa el MIME type que reporta Multer
- No uses `any` en TypeScript

Proporciona el contenido completo de cada archivo y los comandos de instalación.
```

---

### TAREA 5 — Interfaz de usuario: Dashboard con botón para añadir candidato

**Descripción detallada:**

Actualmente el frontend muestra el scaffold por defecto de Create React App. El primer paso de la interfaz es construir el dashboard del reclutador, que debe incluir:

- **Componente `Dashboard`:** página principal que el reclutador ve al entrar. Debe mostrar el nombre del sistema ATS, un encabezado y, de manera prominente y accesible, un botón "Añadir Candidato".
- **Enrutamiento:** configurar React Router para que `/` muestre el Dashboard y `/candidates/new` muestre el formulario de añadir candidato (que se construirá en la siguiente tarea).
- **Estilos:** el botón debe ser visualmente destacado (color primario, tamaño adecuado, con ícono si es posible), accesible por teclado y con estados hover/focus claramente visibles.
- **Compatibilidad:** el layout debe ser responsive para móvil, tablet y escritorio.

**Criterios de completitud:**
- Dashboard visible en ruta `/`.
- Botón "Añadir Candidato" navega a `/candidates/new`.
- Diseño responsive funcional en al menos 3 breakpoints (móvil <768px, tablet 768-1024px, escritorio >1024px).
- El botón tiene `aria-label` adecuado para accesibilidad.

---

**PROMPT 5:**

```
Eres un experto en desarrollo frontend con React 18, TypeScript y CSS/CSS Modules.

## Contexto del proyecto
- Frontend en `frontend/src/` con Create React App + TypeScript
- React versión 18.3
- Actualmente solo existe `App.tsx` con el scaffold por defecto
- No hay librería de componentes UI instalada (se puede sugerir instalar una ligera como react-bootstrap o usar CSS puro)
- El backend corre en `http://localhost:3010`

## Objetivo
Construye la página principal del dashboard del reclutador con navegación a la página de añadir candidato.

## Tareas a realizar

### 1. Instala React Router
Proporciona el comando para instalar `react-router-dom` v6 y sus tipos `@types/react-router-dom`.

### 2. Configura el enrutamiento en `frontend/src/index.tsx`
- Envuelve `<App>` con `<BrowserRouter>` de React Router v6

### 3. Modifica `frontend/src/App.tsx`
- Define las rutas usando `<Routes>` y `<Route>`:
  - `/` → componente `Dashboard`
  - `/candidates/new` → componente `AddCandidateForm` (placeholder por ahora, se implementa en siguiente tarea)
  - Cualquier otra ruta → redirect a `/`

### 4. Crea `frontend/src/pages/Dashboard.tsx`
Componente funcional que muestre:
- Encabezado con el nombre del sistema: "LTI — Sistema ATS"
- Subtítulo: "Panel del Reclutador"
- Un botón prominente "Añadir Candidato" que use `useNavigate()` para ir a `/candidates/new`
- El botón debe tener: `aria-label="Añadir nuevo candidato al sistema"`, un ícono "+" visual

### 5. Crea `frontend/src/pages/Dashboard.module.css`
Estilos para el Dashboard:
- Layout centrado con `min-height: 100vh`
- Botón primario con:
  - Color de fondo destacado (ej: `#1a73e8` azul Google-style o similar)
  - Texto blanco, `border-radius: 8px`, `padding: 12px 24px`
  - Transición en hover (oscurece el fondo 10%)
  - Outline visible en focus (accesibilidad de teclado)
- Diseño responsive:
  - En móvil (<768px): el botón ocupa el 100% del ancho
  - En tablet (768-1024px): botón centrado con ancho fijo
  - En escritorio (>1024px): botón en la esquina superior derecha o en un panel lateral

### 6. Crea `frontend/src/pages/AddCandidateForm.tsx` (placeholder)
Componente simple que muestre "Formulario de Añadir Candidato - En construcción" y un botón "Volver" que navega a `/`.

### 7. Actualiza `frontend/src/App.css`
Limpia los estilos por defecto del scaffold de CRA que no sean necesarios.

## Restricciones
- Usa React Router v6 (no v5): usa `useNavigate`, `<Routes>`, `<Route>` (no `<Switch>`)
- No uses `any` en TypeScript
- Usa CSS Modules para los estilos de cada componente
- El componente Dashboard debe ser accesible: el botón debe poder activarse con teclado (Enter y Espacio)
- No instales librerías de UI pesadas (sin Material UI, sin Ant Design)

Proporciona el contenido completo de cada archivo.
```

---

### TAREA 6 — Formulario frontend para ingresar datos del candidato

**Descripción detallada:**

Esta es la tarea más extensa del frontend. El formulario debe capturar toda la información del candidato de forma clara y organizada. Los requerimientos son:

- **Secciones del formulario:** dividir en secciones visuales (Datos Personales, Educación, Experiencia Laboral) para mejorar la usabilidad.
- **Campos de datos personales:** nombre, apellido, email, teléfono, dirección.
- **Sección de Educación (dinámica):** el reclutador puede añadir múltiples entradas de educación. Cada entrada tiene: institución, título/grado, campo de estudio, fecha inicio, fecha fin. Debe haber botones "Añadir educación" y "Eliminar" por entrada.
- **Sección de Experiencia Laboral (dinámica):** misma mecánica que educación, con campos: empresa, cargo, descripción, fecha inicio, fecha fin.
- **Estado del formulario:** gestionado con `useState` o con una librería de formularios (se recomienda `react-hook-form` por ser ligera y sin dependencias).
- **Accesibilidad:** todos los campos deben tener `<label>` asociado, mensajes de error accesibles con `aria-describedby`, y el formulario debe ser navegable por teclado.

**Criterios de completitud:**
- Todos los campos descritos están presentes y funcionales.
- Las secciones dinámicas de educación y experiencia permiten añadir y eliminar entradas.
- El formulario es responsive.
- Cada campo tiene su label correctamente asociado.

---

**PROMPT 6:**

```
Eres un experto en desarrollo frontend con React 18, TypeScript y react-hook-form.

## Contexto del proyecto
- Frontend en `frontend/src/` con Create React App + TypeScript
- React Router v6 ya configurado con ruta `/candidates/new` → `AddCandidateForm`
- El placeholder `AddCandidateForm.tsx` existe pero está vacío
- El backend espera un `POST /api/candidates` con el body definido en `CreateCandidateDto`

## Objetivo
Implementa el formulario completo de añadir candidato con campos dinámicos para educación y experiencia laboral.

## Estructura del formulario

### Sección 1: Datos Personales
| Campo | Tipo | Requerido |
|-------|------|-----------|
| firstName | text | Sí |
| lastName | text | Sí |
| email | email | Sí |
| phone | tel | No |
| address | text | No |

### Sección 2: Educación (dinámica — 0 a N entradas)
| Campo | Tipo | Requerido |
|-------|------|-----------|
| institution | text | Sí |
| degree | text | Sí |
| fieldOfStudy | text | Sí |
| startDate | date | Sí |
| endDate | date | No |

### Sección 3: Experiencia Laboral (dinámica — 0 a N entradas)
| Campo | Tipo | Requerido |
|-------|------|-----------|
| company | text | Sí |
| position | text | Sí |
| description | textarea | No |
| startDate | date | Sí |
| endDate | date | No |

## Tareas a realizar

### 1. Instala react-hook-form
Proporciona el comando de instalación.

### 2. Implementa `frontend/src/pages/AddCandidateForm.tsx`
Usa `useForm` y `useFieldArray` de react-hook-form para:

**Datos personales:**
- Un `<input>` por cada campo con su `<label>` asociado
- Validaciones inline usando las reglas de react-hook-form (required, pattern para email, minLength para teléfono)

**Sección Educación:**
- `useFieldArray` para el campo `educations`
- Botón "Añadir educación" que hace `append({...})` con valores vacíos
- Por cada entrada: un botón "Eliminar" que hace `remove(index)`
- Mostrar el número de entrada ("Educación 1", "Educación 2", etc.)

**Sección Experiencia Laboral:**
- `useFieldArray` para el campo `workExperiences`
- Misma mecánica que educación

**Submit:**
- `handleSubmit` llama a una función `onSubmit` que será implementada en la siguiente tarea (de integración con API)
- Por ahora, `onSubmit` puede simplemente hacer `console.log(data)` y mostrar un `alert('Formulario enviado correctamente')`
- Botón "Guardar Candidato" (tipo submit)
- Botón "Cancelar" que navega de vuelta a `/`

### 3. Crea `frontend/src/pages/AddCandidateForm.module.css`
Estilos para el formulario:
- Layout en columna única centrada (max-width: 800px)
- Cada sección con un `<fieldset>` y `<legend>` visualmente diferenciados
- Inputs ocupan el 100% del ancho de su contenedor
- Labels sobre los inputs (no al lado)
- Mensajes de error en rojo debajo del campo
- Botones de añadir entrada: estilo secundario (outline)
- Botones de eliminar entrada: estilo peligro (rojo claro)
- Botón de submit: estilo primario destacado
- Responsive: en móvil los campos de fecha van apilados

### 4. Crea `frontend/src/types/candidate.ts`
Define las interfaces TypeScript del frontend (paralelas a los DTOs del backend):
- `EducationFormData`
- `WorkExperienceFormData`
- `CandidateFormData`

## Restricciones
- Usa `react-hook-form` v7 (no v6): usa `register`, `control`, `formState.errors`, `handleSubmit`, `useFieldArray`
- Cada campo de error debe mostrarse con `aria-describedby` apuntando al mensaje de error para accesibilidad
- No uses `any` en TypeScript
- Todos los `<input>` deben tener `id` y su `<label>` debe tener `htmlFor` con el mismo valor

Proporciona el contenido completo de cada archivo.
```

---

### TAREA 7 — Validación de datos en el formulario frontend

**Descripción detallada:**

La validación debe ocurrir en dos niveles:
- **Validación en tiempo real (cliente):** react-hook-form valida mientras el usuario interactúa con el formulario. Los mensajes de error aparecen debajo de cada campo tan pronto como el usuario toca y sale del campo (onBlur) o intenta enviar el formulario.
- **Validaciones a implementar:**
  - `firstName`, `lastName`: requeridos, mínimo 2 caracteres, máximo 50.
  - `email`: requerido, expresión regular para formato válido.
  - `phone`: opcional, si se proporciona debe ser numérico con posible `+` al inicio, entre 7 y 15 dígitos.
  - `address`: opcional, máximo 100 caracteres.
  - En educación y experiencia: si el usuario añade una sección, los campos marcados como requeridos dentro de ella deben cumplirse.
  - `endDate` debe ser posterior a `startDate` si se proporciona.
- **UX de validación:** los campos con error deben tener un borde rojo, el mensaje de error debe ser claro y en español, y el botón de submit debe estar deshabilitado mientras haya errores (o mostrarlos al intentar enviar).

**Criterios de completitud:**
- Todos los campos tienen sus reglas de validación definidas.
- Los mensajes de error son descriptivos y en español.
- La validación `endDate > startDate` funciona correctamente.
- El formulario no se puede enviar si hay errores.

---

**PROMPT 7:**

```
Eres un experto en validación de formularios con React, TypeScript y react-hook-form v7.

## Contexto del proyecto
- El formulario `AddCandidateForm.tsx` ya existe en `frontend/src/pages/`
- Usa `react-hook-form` v7 con `useForm`, `useFieldArray`
- Los tipos están definidos en `frontend/src/types/candidate.ts`

## Objetivo
Añade validaciones completas y accesibles al formulario de añadir candidato, con mensajes de error en español.

## Reglas de validación a implementar

### Datos Personales

| Campo | Regla | Mensaje de error |
|-------|-------|-----------------|
| firstName | Requerido, min 2 chars, max 50 chars | "El nombre es obligatorio" / "Mínimo 2 caracteres" / "Máximo 50 caracteres" |
| lastName | Requerido, min 2 chars, max 50 chars | "El apellido es obligatorio" / "Mínimo 2 caracteres" / "Máximo 50 caracteres" |
| email | Requerido, regex de email | "El correo electrónico es obligatorio" / "Introduce un correo electrónico válido" |
| phone | Opcional; si se proporciona: regex `/^[+]?[\d\s\-()]{7,15}$/` | "El teléfono debe tener entre 7 y 15 dígitos" |
| address | Opcional, max 100 chars | "La dirección no puede superar los 100 caracteres" |

**Regex de email recomendado:** `/^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/`

### Educación (por cada entrada dinámica)

| Campo | Regla | Mensaje de error |
|-------|-------|-----------------|
| institution | Requerido, min 2 chars | "El nombre de la institución es obligatorio" |
| degree | Requerido | "El título/grado es obligatorio" |
| fieldOfStudy | Requerido | "El campo de estudio es obligatorio" |
| startDate | Requerido, fecha válida | "La fecha de inicio es obligatoria" |
| endDate | Opcional; si se proporciona: debe ser >= startDate | "La fecha de fin debe ser posterior a la fecha de inicio" |

### Experiencia Laboral (por cada entrada dinámica)

| Campo | Regla | Mensaje de error |
|-------|-------|-----------------|
| company | Requerido, min 2 chars | "El nombre de la empresa es obligatorio" |
| position | Requerido | "El cargo es obligatorio" |
| description | Opcional, max 500 chars | "La descripción no puede superar los 500 caracteres" |
| startDate | Requerido, fecha válida | "La fecha de inicio es obligatoria" |
| endDate | Opcional; si se proporciona: debe ser >= startDate | "La fecha de fin debe ser posterior a la fecha de inicio" |

## Tareas a realizar

### 1. Actualiza `AddCandidateForm.tsx`
- Añade el modo de validación `mode: 'onBlur'` en `useForm` para validar al salir del campo
- Implementa todas las reglas en los atributos `validate` y `pattern` de `register`
- Para `endDate` > `startDate`: usa la función `validate` de react-hook-form con acceso a `getValues`
- Crea una función auxiliar `ErrorMessage({ error }: { error?: FieldError })` que renderice el mensaje de error con estilos accesibles

### 2. Estilos de validación (actualiza `AddCandidateForm.module.css`)
Añade:
- `.inputError`: borde rojo `2px solid #d32f2f`, background ligeramente rosado
- `.errorMessage`: texto rojo, tamaño 0.875rem, margin-top 4px
- `.submitDisabled`: estilos para el botón deshabilitado (cursor: not-allowed, opacidad 0.6)

### 3. Accesibilidad de los errores
Asegúrate de que cada mensaje de error:
- Tenga `id="fieldName-error"` (ej: `id="email-error"`)
- El input correspondiente tenga `aria-describedby="email-error"`
- Cuando hay error, el input tenga `aria-invalid="true"`

### 4. Comportamiento del botón Submit
- El botón "Guardar Candidato" debe estar deshabilitado (`disabled`) mientras `formState.isSubmitting` sea true
- Muestra un texto diferente durante el envío: "Guardando..." en lugar de "Guardar Candidato"

## Restricciones
- No uses librerías de validación externas como Yup o Zod (usa las capacidades nativas de react-hook-form)
- Todos los mensajes de error en español
- No uses `any` en TypeScript
- La función `validate` para fechas debe manejar el caso en que `endDate` esté vacío (no es error)

Proporciona únicamente los cambios necesarios sobre los archivos existentes, indicando qué líneas o secciones se modifican.
```

---

### TAREA 8 — Integración del formulario frontend con la API backend

**Descripción detallada:**

Con el formulario validado en el cliente y el backend listo, hay que conectarlos. Esto implica:

- **Servicio de API (`candidateService.ts` en frontend):** una capa de abstracción sobre `fetch` o `axios` que encapsula las llamadas a la API del backend. Facilita el testing y el cambio de implementación.
- **Función `addCandidate`:** transforma el `CandidateFormData` del formulario al formato esperado por el backend y hace el `POST /api/candidates`.
- **Subida de CV:** si el usuario adjuntó un archivo, realizar un segundo `POST /api/candidates/:id/resume` con `FormData`.
- **Manejo de la respuesta:** si la API devuelve 201, limpiar el formulario y redirigir con mensaje de éxito. Si devuelve 400 o 409, mostrar los errores específicos en el formulario (no como alert genérico). Si hay un error de red (5xx o sin conexión), mostrar un mensaje de error global.
- **Loading state:** mientras la petición está en curso, el botón muestra "Guardando..." y el formulario queda deshabilitado.

**Criterios de completitud:**
- El candidato se crea en la base de datos al enviar el formulario.
- Los errores de la API se muestran en los campos correctos del formulario.
- El estado de carga es visible para el usuario.
- Si hay archivo, se sube correctamente después de crear el candidato.

---

**PROMPT 8:**

```
Eres un experto en integración de APIs REST desde React con TypeScript y react-hook-form.

## Contexto del proyecto
- Frontend React 18 + TypeScript en `frontend/src/`
- El formulario `AddCandidateForm.tsx` usa react-hook-form v7
- El backend corre en `http://localhost:3010`
- Endpoints disponibles:
  - `POST http://localhost:3010/api/candidates` — crea candidato, body JSON
  - `POST http://localhost:3010/api/candidates/:id/resume` — sube CV, multipart/form-data, campo `resume`
- Las respuestas del backend siguen el formato `{ success: boolean, data?: any, error?: string, errors?: string[] }`

## Objetivo
Conecta el formulario con la API del backend, maneja todos los estados (loading, éxito, error) y sube el CV si el usuario adjuntó uno.

## Tareas a realizar

### 1. Crea `frontend/src/services/candidateService.ts`
Implementa las siguientes funciones usando `fetch` nativo:

```typescript
// Crea un candidato. Devuelve el candidato creado o lanza un error tipado.
async function createCandidate(data: CandidateFormData): Promise<CandidateResponse>

// Sube el CV de un candidato. Devuelve la referencia al archivo o lanza error.
async function uploadCandidateResume(candidateId: number, file: File): Promise<ResumeResponse>
```

Define también los tipos de respuesta `CandidateResponse` y `ResumeResponse` en `frontend/src/types/candidate.ts`.

Manejo de errores en el servicio:
- Si el status es 400: lanza un error con los mensajes del array `errors`
- Si el status es 409: lanza un error con el mensaje de `error` ("El candidato ya existe")
- Si el status es 5xx o hay error de red: lanza un error con "Error de conexión con el servidor. Inténtalo de nuevo."

### 2. Añade campo de carga de archivo al formulario (`AddCandidateForm.tsx`)
Añade en la sección inferior del formulario, antes del botón submit:
- Un `<input type="file">` con label "CV del candidato (PDF o DOCX)"
- `accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"`
- Gestionado con `useRef` (no con react-hook-form, para acceder al `File` directamente)
- Texto de ayuda debajo: "Archivos aceptados: PDF, DOCX. Tamaño máximo: 5 MB."
- Validación cliente: si se selecciona un archivo, verificar que sea PDF o DOCX y que no supere 5 MB; mostrar error si no cumple

### 3. Implementa `onSubmit` en `AddCandidateForm.tsx`
La función `onSubmit(data: CandidateFormData)` debe:

```
1. Llamar a `candidateService.createCandidate(data)`
2. Si hay archivo seleccionado:
   a. Llamar a `candidateService.uploadCandidateResume(candidato.id, archivo)`
   b. Si falla la subida: mostrar warning (no es error crítico, el candidato ya fue creado)
3. Si todo va bien:
   a. Mostrar mensaje de éxito (ver Tarea 9)
   b. Navegar a `/` con `useNavigate`
4. Si el servicio lanza error de email duplicado (409):
   a. Usar `setError('email', { message: 'Este correo ya está registrado en el sistema' })` de react-hook-form
5. Si hay error de validación (400):
   a. Mostrar el error en un banner global encima del formulario
6. Si hay error de red:
   a. Mostrar el error en un banner global
```

### 4. Añade el banner de error global al formulario
- Un `<div role="alert" aria-live="polite">` que aparece cuando hay errores globales
- Estilos: fondo rojo claro, borde rojo, padding, icono de alerta opcional

### 5. Variable de entorno para la URL base de la API
- Crea `frontend/.env` con `REACT_APP_API_URL=http://localhost:3010`
- Usa `process.env.REACT_APP_API_URL` en el servicio

## Restricciones
- No uses `axios` ni ninguna librería HTTP; usa `fetch` nativo
- No uses `any` en TypeScript
- El servicio debe ser una clase o módulo con funciones exportadas, no un hook de React
- El estado `isSubmitting` de react-hook-form debe reflejar correctamente el estado de la petición asíncrona

Proporciona el contenido completo de los archivos nuevos y los cambios sobre los existentes.
```

---

### TAREA 9 — Mensajes de confirmación y feedback visual al usuario

**Descripción detallada:**

La historia de usuario requiere que al completar el formulario y enviar la información, aparezca un mensaje de confirmación de éxito. También debe haber feedback visual para otros estados:

- **Mensaje de éxito:** un componente tipo "toast" o "snackbar" que aparece en la parte superior/inferior de la pantalla durante 4-5 segundos tras añadir el candidato exitosamente. Debe indicar el nombre del candidato añadido.
- **Mensaje de error global:** un banner persistente (no desaparece solo) que muestra el error de conexión o del servidor. El usuario debe poder cerrarlo.
- **Indicador de carga:** mientras se envía el formulario, un spinner o un indicador de progreso que bloquee el re-envío accidental.
- **Reutilización:** estos componentes deben ser genéricos y reutilizables para otros contextos del sistema en el futuro.

**Criterios de completitud:**
- Toast de éxito aparece y desaparece automáticamente en 4 segundos.
- Banner de error es visible y tiene botón de cierre.
- El spinner se muestra durante el envío y bloquea el botón.
- Los componentes son accesibles (`role="alert"`, `aria-live`).

---

**PROMPT 9:**

```
Eres un experto en componentes UI accesibles con React 18 y TypeScript.

## Contexto del proyecto
- Frontend React 18 + TypeScript en `frontend/src/`
- Se necesitan componentes de feedback reutilizables
- No usar librerías de UI externas

## Objetivo
Crea componentes de feedback visual accesibles y reutilizables: Toast de éxito, Banner de error, y Spinner de carga.

## Componentes a crear

### 1. `frontend/src/components/Toast.tsx` + `Toast.module.css`
Componente `<Toast message={string} type={'success'|'error'|'warning'} onClose={() => void} />`:
- Aparece superpuesto en la esquina superior derecha de la pantalla (position: fixed)
- Tiene un icono según el tipo: ✓ para success, ✗ para error, ⚠ para warning
- Tiene un botón "×" para cerrarlo manualmente
- Se auto-cierra después de 4 segundos (usa `useEffect` con `setTimeout`)
- Animación de entrada: slide desde la derecha (CSS transition)
- `role="status"` y `aria-live="polite"` para lectores de pantalla
- Props: `message: string`, `type: 'success' | 'error' | 'warning'`, `onClose: () => void`, `duration?: number` (default 4000ms)

### 2. `frontend/src/components/ErrorBanner.tsx` + `ErrorBanner.module.css`
Componente `<ErrorBanner message={string} onClose={() => void} />`:
- Banner fijo en la parte superior del contenedor donde se use (no fixed, sino dentro del flujo del formulario)
- Color de fondo rojo claro (`#ffebee`), borde izquierdo rojo grueso
- Icono de alerta a la izquierda
- Texto del error a la derecha del icono
- Botón "×" para cerrar
- `role="alert"` y `aria-live="assertive"` (los errores son urgentes)

### 3. `frontend/src/components/Spinner.tsx` + `Spinner.module.css`
Componente `<Spinner size?: 'sm'|'md'|'lg' label?: string />`:
- Círculo animado (CSS border-radius + animation rotate)
- Tamaños: sm=16px, md=24px (default), lg=40px
- `role="status"` y `<span className="sr-only">{label || 'Cargando...'}</span>` para accesibilidad
- Clase CSS `.srOnly` que hace el span visualmente invisible pero legible por lectores de pantalla

### 4. `frontend/src/components/index.ts`
Barrel export que re-exporte los tres componentes.

### 5. `frontend/src/hooks/useToast.ts`
Hook personalizado para gestionar el estado del toast:
```typescript
function useToast() {
  // Devuelve:
  // toast: { message: string, type: 'success'|'error'|'warning' } | null
  // showToast: (message: string, type: ...) => void
  // hideToast: () => void
}
```

### 6. Integra el Toast en `frontend/src/App.tsx`
- Importa `useToast` y añade `<Toast>` condicionalmente en el nivel de `App`
- Pasa `showToast` via Context o como prop a los componentes que lo necesiten
- Crea `frontend/src/context/ToastContext.tsx` con un `ToastProvider` y un hook `useToastContext`

### 7. Integra en `AddCandidateForm.tsx`
- Usa `useToastContext()` para llamar a `showToast('Candidato añadido exitosamente', 'success')` tras el envío exitoso
- Reemplaza el banner de error global por `<ErrorBanner>` donde corresponda
- Usa `<Spinner size="sm" />` dentro del botón de submit cuando `isSubmitting` es true

## Restricciones
- No usar librerías de animación (framer-motion, etc.), solo CSS transitions
- Todos los componentes deben tener PropTypes implícitos vía TypeScript (no usar `PropTypes` de React)
- El timer del Toast debe limpiarse en el `useEffect` cleanup para evitar memory leaks
- No uses `any` en TypeScript

Proporciona el contenido completo de cada archivo.
```

---

### TAREA 10 — Seguridad y privacidad de los datos del candidato

**Descripción detallada:**

Los datos de los candidatos son información personal sensible (PII — Personally Identifiable Information). El sistema debe implementar medidas de seguridad básicas pero esenciales:

- **Sanitización de inputs:** usar `express-validator` o sanitización manual para prevenir XSS y ataques de inyección en los datos de texto antes de persistirlos. Prisma protege contra SQL injection por defecto, pero los datos de texto libre deben sanitizarse.
- **CORS:** configurar correctamente el middleware CORS en Express para aceptar únicamente peticiones desde el origen del frontend (`http://localhost:3000` en desarrollo).
- **Cabeceras de seguridad HTTP:** usar `helmet` para añadir cabeceras de seguridad estándar (X-Content-Type-Options, X-Frame-Options, Content-Security-Policy básica, etc.).
- **Límite de tasa (Rate Limiting):** usar `express-rate-limit` para limitar el número de peticiones al endpoint de creación de candidatos y al de subida de archivos, previniendo abuso.
- **Validación de tipo de archivo en profundidad:** verificar el magic number (primeros bytes) del archivo subido para confirmar que es realmente un PDF o DOCX, no sólo basarse en el MIME type declarado.
- **Variables de entorno:** asegurarse de que la URL de la base de datos y cualquier secreto no esté hardcodeado. Verificar que `.env` esté en `.gitignore`.

**Criterios de completitud:**
- `helmet` configurado en el servidor Express.
- CORS configurado con origen restringido.
- Rate limiting aplicado a `POST /api/candidates`.
- Los inputs de texto se sanitizan antes de persistir.
- `.env` en `.gitignore`.

---

**PROMPT 10:**

```
Eres un experto en seguridad de aplicaciones web con Node.js, Express y TypeScript.

## Contexto del proyecto
- Backend Express + TypeScript en `backend/src/index.ts` (puerto 3010)
- Endpoints existentes: `POST /api/candidates`, `POST /api/candidates/:id/resume`
- Usa Prisma ORM (protegido contra SQL injection por defecto)
- Variables de entorno gestionadas con `dotenv`

## Objetivo
Implementa las medidas de seguridad esenciales para proteger los datos personales de los candidatos y el servidor en general.

## Medidas de seguridad a implementar

### 1. Cabeceras HTTP de seguridad con Helmet
Instala `helmet` e intégralo en `index.ts`:
- `app.use(helmet())` justo después de `const app = express()`
- Configura `contentSecurityPolicy` para permitir sólo recursos del mismo origen
- Indica el comando de instalación: `npm install helmet` y `npm install -D @types/helmet`

### 2. CORS configurado correctamente
Instala `cors` y configúralo:
- Orígenes permitidos: leer de `process.env.CORS_ORIGIN` (valor por defecto: `http://localhost:3000`)
- Métodos permitidos: `GET, POST, PUT, DELETE`
- Headers permitidos: `Content-Type, Authorization`
- Indica el comando de instalación

### 3. Rate Limiting
Instala `express-rate-limit` y aplica:
- **Límite global:** máximo 100 peticiones por IP cada 15 minutos en todas las rutas
- **Límite estricto para candidatos:** máximo 10 peticiones por IP cada hora en `POST /api/candidates` y `POST /api/candidates/:id/resume`
- Si se supera el límite, responder con HTTP 429 y mensaje: `{ success: false, error: "Demasiadas solicitudes. Inténtalo más tarde." }`

### 4. Sanitización de inputs de texto
Sin instalar librerías adicionales, implementa en el middleware `validateCandidateInput.ts` una función `sanitizeString(str: string): string` que:
- Recorte espacios en blanco al inicio y fin (`trim()`)
- Elimine caracteres de control (regex: `/[\x00-\x1F\x7F]/g`)
- No escape HTML (Prisma y PostgreSQL manejan esto; no queremos doble escape)
- Aplica esta función a todos los campos de tipo string antes de pasarlos al controlador

### 5. Verificación de tipo de archivo por magic number
En `uploadConfig.ts`, antes de aceptar el archivo:
- Lee los primeros 8 bytes del buffer del archivo (usa la opción `memoryStorage` de Multer para tener acceso al buffer en el fileFilter, o usa un enfoque alternativo compatible con diskStorage)
- Firma de PDF: `%PDF` (bytes: `25 50 44 46`)
- Firma de DOCX: `PK\x03\x04` (bytes: `50 4B 03 04`) — DOCX es un ZIP
- Si el magic number no coincide, rechaza el archivo con error descriptivo
- Explica el tradeoff entre `memoryStorage` (acceso al buffer pero usa RAM) vs `diskStorage` (eficiente en disco pero requiere leer el archivo después de guardarlo) y recomienda cuál usar para este caso

### 6. Variables de entorno y .gitignore
Verifica que `backend/.gitignore` exista y contenga:
```
.env
node_modules/
dist/
uploads/resumes/*
!uploads/resumes/.gitkeep
```
Si no existe, créalo con ese contenido.

Crea o actualiza `backend/.env.example` (sin valores reales) con todas las variables necesarias:
```
DATABASE_URL=postgresql://user:password@localhost:5432/ats_db
CORS_ORIGIN=http://localhost:3000
PORT=3010
```

### 7. Actualiza `backend/src/index.ts`
Muestra la versión final de `index.ts` con todos los middlewares de seguridad en el orden correcto:
1. helmet
2. cors
3. express.json() con límite de tamaño: `{ limit: '10kb' }` (para prevenir payloads gigantes)
4. rate limiter global
5. rutas
6. middleware de errores global

## Restricciones
- No hardcodees secrets en el código
- Los mensajes de error de seguridad (rate limit, etc.) en español
- No deshabilites ninguna cabecera de helmet sin justificación
- Documenta brevemente en comentarios por qué se aplica cada medida

Proporciona el contenido completo de los archivos modificados y los comandos de instalación en orden.
```

---

### TAREA 11 — Accesibilidad y compatibilidad cross-browser

**Descripción detallada:**

La historia de usuario especifica que la funcionalidad debe ser accesible y compatible con diferentes dispositivos y navegadores. Esto requiere:

- **Auditoría de accesibilidad WCAG 2.1 nivel AA:** revisar todos los componentes creados contra los criterios de accesibilidad: contraste de color suficiente (mínimo 4.5:1 para texto normal), navegación completa por teclado, etiquetas semánticas correctas, roles ARIA apropiados.
- **Pruebas de responsive design:** verificar que el formulario y el dashboard funcionen en los breakpoints definidos (móvil, tablet, escritorio).
- **Compatibilidad de navegadores:** asegurar que el CSS y JavaScript usados son compatibles con los últimos navegadores modernos (Chrome, Firefox, Safari, Edge). Create React App ya transpila con Babel, pero algunas APIs CSS (como `gap` en flexbox en Safari antiguo) pueden requerir prefijos.
- **Gestión del foco:** cuando el formulario se envía con errores, el foco debe moverse al primer campo con error. Cuando el formulario se envía correctamente, el foco debe moverse al mensaje de confirmación.
- **Skip link:** añadir un "skip to main content" link al inicio del layout para usuarios de teclado.

**Criterios de completitud:**
- Ratio de contraste ≥ 4.5:1 para todo el texto.
- El formulario completo es operable únicamente con teclado.
- El foco se gestiona correctamente en submit exitoso y con errores.
- `axe-core` (librería de auditoría) no reporta violaciones críticas.

---

**PROMPT 11:**

```
Eres un experto en accesibilidad web (WCAG 2.1) y en pruebas de compatibilidad cross-browser con React y TypeScript.

## Contexto del proyecto
- Frontend React 18 + TypeScript en `frontend/src/`
- Componentes existentes: Dashboard, AddCandidateForm, Toast, ErrorBanner, Spinner
- Se usa CSS Modules para los estilos

## Objetivo
Audita y mejora la accesibilidad y compatibilidad de todos los componentes, y escribe tests de accesibilidad automatizados.

## Tareas a realizar

### 1. Instala herramientas de auditoría
Indica los comandos para instalar:
- `@axe-core/react` para auditoría en desarrollo
- `jest-axe` para tests de accesibilidad automatizados

### 2. Integra `@axe-core/react` en desarrollo
En `frontend/src/index.tsx`:
- Importa e inicializa axe-core sólo en `process.env.NODE_ENV === 'development'`
- Esto mostrará violaciones de accesibilidad en la consola durante el desarrollo

### 3. Skip link de navegación
En `frontend/src/App.tsx` (o en el layout raíz):
- Añade antes de todo el contenido: `<a href="#main-content" className={styles.skipLink}>Saltar al contenido principal</a>`
- El elemento `<main>` debe tener `id="main-content"`
- El skip link es visualmente oculto pero aparece al recibir foco (CSS: `position absolute; top -100%; &:focus { top: 0 }`)

### 4. Revisión de contraste de color
Verifica y ajusta los colores definidos en los CSS Modules:
- El botón primario (azul `#1a73e8`) con texto blanco: verifica ratio ≥ 4.5:1
- Los mensajes de error (texto rojo sobre fondo rojo claro): ajusta si el ratio es insuficiente
- Proporciona los valores hexadecimales finales que cumplan WCAG AA

### 5. Gestión del foco en el formulario
En `AddCandidateForm.tsx`:
- **En submit con errores:** usa `useEffect` que observe `formState.errors` y, cuando hay errores, mueva el foco al primer input con error usando `ref` y `.focus()`
- **En submit exitoso:** el toast de éxito debe recibir el foco automáticamente (o un elemento con `role="status"` debe anunciarlo)

### 6. Navegación por teclado
Verifica y documenta el orden de tabulación (tabindex) en:
- El formulario: los campos deben ser tabulables en orden lógico
- Los botones "Añadir educación" y "Eliminar": deben ser botones `<button>` (no `<div>` clickables)
- El toast y el banner de error: el botón de cierre debe ser focusable y tener `aria-label="Cerrar notificación"`

### 7. Tests de accesibilidad con `jest-axe`
Crea `frontend/src/tests/accessibility.test.tsx`:
- Test para `Dashboard`: renderiza y verifica sin violaciones axe
- Test para `AddCandidateForm`: renderiza y verifica sin violaciones axe
- Test para `Toast` con tipo success, error y warning
- Test para `ErrorBanner`

Ejemplo de estructura de test:
```typescript
import { axe, toHaveNoViolations } from 'jest-axe';
expect.extend(toHaveNoViolations);

test('Dashboard no tiene violaciones de accesibilidad', async () => {
  const { container } = render(<Dashboard />);
  const results = await axe(container);
  expect(results).toHaveNoViolations();
});
```

### 8. Compatibilidad CSS
Revisa los CSS Modules existentes y añade donde sea necesario:
- Prefijos `-webkit-` para propiedades que lo requieran en Safari
- Fallbacks para `gap` en flexbox (usa margin como fallback si es necesario)
- Verifica que los `input[type="date"]` funcionan en Firefox (que no tiene buen soporte nativo de date picker; añade un comentario advirtiendo de esto)

## Restricciones
- No modifiques la lógica de negocio, sólo los aspectos de accesibilidad y compatibilidad
- `jest-axe` debe configurarse en `frontend/jest.config.js` si es necesario
- Documenta cualquier excepción o tradeoff de accesibilidad con un comentario

Proporciona el contenido de los archivos nuevos y los cambios sobre los existentes.
```

---

### TAREA 12 — Tests de integración end-to-end y cobertura de tests

**Descripción detallada:**

Para asegurar que todo el flujo funciona correctamente de extremo a extremo, hay que definir una suite de tests que valide el flujo completo: desde que el reclutador hace clic en "Añadir Candidato" hasta que el candidato aparece guardado en la base de datos.

- **Tests unitarios del backend:** ya definidos en tareas anteriores. Verificar que el jest.config.js del backend está configurado para TypeScript y que todos los tests pasan.
- **Tests de integración del backend:** usando Supertest y una base de datos de test (separada de la de desarrollo), probar los endpoints end-to-end reales (no mocks).
- **Tests de componentes frontend:** usando React Testing Library, probar que los componentes renderizan correctamente y responden a las interacciones del usuario.
- **Tests del flujo de formulario:** simular que un usuario rellena el formulario completo, lo envía y se muestra el toast de éxito.
- **Cobertura:** configurar la cobertura de código en Jest y aspirar a >80% en las capas de servicio y controlador.

**Criterios de completitud:**
- `npm test` en backend ejecuta todos los tests y pasan.
- `npm test` en frontend ejecuta todos los tests y pasan.
- Cobertura de servicio backend >80%.
- El test de flujo de formulario simula la interacción completa del usuario.

---

**PROMPT 12:**

```
Eres un experto en testing de aplicaciones web con Jest, React Testing Library y Supertest con TypeScript.

## Contexto del proyecto
- **Backend:** Jest + Supertest, configurado en `backend/jest.config.js`. Express app exportada como `export const app` desde `backend/src/index.ts`
- **Frontend:** Jest + React Testing Library, configurado en `frontend/jest.config.js`
- Los tests unitarios básicos ya existen en `backend/src/tests/` y `frontend/src/tests/`

## Objetivo
Completa la suite de tests para asegurar la cobertura de los flujos críticos de la funcionalidad de añadir candidatos.

## Tests a implementar

### Backend: Tests de integración reales (`backend/src/tests/candidateIntegration.test.ts`)
Estos tests usan Supertest con una base de datos de test separada:
- Configura una variable de entorno `DATABASE_URL` de test en `backend/.env.test`
- Antes de cada test (`beforeEach`): limpia la tabla de candidatos con `prisma.candidate.deleteMany()`
- Después de todos los tests (`afterAll`): desconecta Prisma

Tests a escribir:
1. `POST /api/candidates` con datos mínimos válidos → 201, body tiene `success: true` y `data.id`
2. `POST /api/candidates` con datos completos (incluyendo education y workExperience) → 201, relaciones incluidas en la respuesta
3. `POST /api/candidates` con email ya existente → 409
4. `POST /api/candidates` con email inválido → 400 con mensaje de error
5. `POST /api/candidates` sin firstName → 400
6. `POST /api/candidates/:id/resume` con candidato válido y archivo PDF → 201
7. `POST /api/candidates/:id/resume` con candidato inexistente → 404
8. `POST /api/candidates/:id/resume` con archivo de tipo inválido → 400

### Frontend: Tests de componentes (`frontend/src/tests/`)

#### `Dashboard.test.tsx`
- Renderiza sin errores
- El botón "Añadir Candidato" está presente en el DOM
- Al hacer clic en el botón, se llama a `navigate('/candidates/new')` (mockea `useNavigate`)

#### `AddCandidateForm.test.tsx`
- Renderiza el formulario con todos los campos esperados
- Muestra error de validación si se intenta enviar con campos requeridos vacíos
- Al hacer clic en "Añadir educación" aparece una nueva sección de educación
- Al hacer clic en "Eliminar" de una sección de educación, desaparece esa sección
- Flujo completo exitoso: rellena todos los campos obligatorios, hace submit, verifica que se llamó a `candidateService.createCandidate` con los datos correctos (mockea el servicio)

#### `Toast.test.tsx`
- Renderiza con tipo 'success' y muestra el mensaje
- Llama a `onClose` después de `duration` ms (usa `jest.useFakeTimers`)
- El botón de cierre manual funciona

### Configuración de cobertura
Actualiza `backend/jest.config.js` y `frontend/jest.config.js` para incluir:
```javascript
collectCoverage: true,
coverageThreshold: {
  global: {
    branches: 70,
    functions: 80,
    lines: 80,
    statements: 80
  }
},
collectCoverageFrom: ['src/**/*.ts', '!src/index.ts', '!src/**/*.d.ts']
```

### Script de test integrado
En la raíz del proyecto, indica cómo configurar un script en el `package.json` raíz (si existe) o proporciona los comandos para ejecutar todos los tests con cobertura:
```bash
cd backend && npm test -- --coverage
cd frontend && npm test -- --coverage --watchAll=false
```

## Restricciones
- Los tests de integración del backend deben usar una DB separada, no la de desarrollo
- No uses `done` callbacks en los tests, usa `async/await`
- Mockea los módulos con `jest.mock()`, no con monkey-patching
- Cada `describe` block debe tener un `afterEach(() => jest.clearAllMocks())`

Proporciona el contenido completo de cada archivo de test y las modificaciones a los archivos de configuración.
```

---

## Resumen de Tareas y Dependencias

```
TAREA 1: Modelado de datos (Prisma schema + migración)
    ↓
TAREA 2: Servicio y repositorio backend
    ↓
TAREA 3: Endpoints REST + validación HTTP
    ↓
TAREA 4: Endpoint de carga de archivos (CV)
    ↓ (paralelo al backend)
TAREA 5: Dashboard frontend + enrutamiento
    ↓
TAREA 6: Formulario frontend (campos + secciones dinámicas)
    ↓
TAREA 7: Validaciones del formulario
    ↓
TAREA 8: Integración formulario ↔ API
    ↓
TAREA 9: Mensajes de feedback (Toast, Banner, Spinner)
    ↓ (puede hacerse en paralelo con Tarea 8)
TAREA 10: Seguridad (Helmet, CORS, Rate Limiting, sanitización)
    ↓ (puede hacerse en paralelo con Tarea 9)
TAREA 11: Accesibilidad y compatibilidad cross-browser
    ↓
TAREA 12: Tests de integración y cobertura
```

### Orden de ejecución recomendado

| Fase | Tareas | Descripción |
|------|--------|-------------|
| Fase 1 — Fundamentos | 1, 2 | Base de datos y lógica de negocio backend |
| Fase 2 — API | 3, 4 | Endpoints REST y carga de archivos |
| Fase 3 — UI Base | 5, 6 | Dashboard y formulario |
| Fase 4 — UX | 7, 8, 9 | Validaciones, integración API y feedback |
| Fase 5 — Calidad | 10, 11, 12 | Seguridad, accesibilidad y tests |

# 3. se indico que ejecute la planificacion en el orden sugerido.