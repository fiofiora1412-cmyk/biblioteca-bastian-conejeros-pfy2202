# Lecturas para Todos

Sistema de consulta bibliotecaria desarrollado con React, Redux Toolkit, REST y GraphQL.

![React](https://img.shields.io/badge/React-19.3.1-087EA4)
![Vite](https://img.shields.io/badge/Vite-8.4.4-646CFF)
![Jest](https://img.shields.io/badge/Jest-320%20passed-success)
![Cypress](https://img.shields.io/badge/Cypress-20%20passed-success)
![Coverage](https://img.shields.io/badge/Jest%20Coverage-96.01%25-success)
![Security](https://img.shields.io/badge/Production%20Vulnerabilities-0-success)

## 1. Información académica

| Campo | Información |
|---|---|
| Estudiante | Bastián Conejeros |
| Institución | Duoc UC |
| Asignatura | Desarrollo Frontend II |
| Sigla | PFY2202 |
| Evaluación | Evaluación Final Transversal |
| Semana | 9 |
| Año | 2026 |

## 2. Descripción del proyecto

Lecturas para Todos es una aplicación web que permite consultar una colección bibliográfica, explorar géneros literarios, conocer la disponibilidad de ejemplares e identificar los préstamos asociados a los usuarios de una biblioteca.

La aplicación implementa una arquitectura modular, gestión centralizada del estado mediante Redux Toolkit, consumo de servicios REST y GraphQL, validación de respuestas y pruebas automatizadas en diferentes niveles.

Su diseño busca proporcionar una experiencia de navegación intuitiva, adaptable y consistente, incorporando mecanismos de recuperación ante errores de comunicación.

El sistema está orientado a la consulta bibliotecaria. Los datos utilizados son simulados y no corresponden a registros personales de usuarios reales.

## 3. Funcionalidades

### Panel principal

- Resumen de la colección bibliográfica.
- Indicadores de ejemplares disponibles y prestados.
- Indicadores de usuarios y préstamos.
- Acceso directo a los géneros literarios.

### Catálogo bibliográfico

- Consulta de 36 libros distribuidos en seis géneros.
- Filtrado por género literario.
- Búsqueda por título, autor e ISBN.
- Búsqueda insensible a mayúsculas y acentos.
- Máximo de diez libros por género.
- Contadores de resultados con singular y plural.
- Restablecimiento de filtros.
- Información bibliográfica completa en cada tarjeta: título, autor, género e ISBN.
- Indicadores individuales de ejemplares totales, disponibles y prestados.
- Identificación de usuarios con préstamos activos directamente en el catálogo.
- Navegación directa desde las tarjetas hacia el historial de los usuarios.
- Mensaje explícito para libros sin préstamos activos.

### Detalle bibliográfico

- Visualización del título, autor, ISBN y género.
- Cantidad total de ejemplares.
- Cantidad de ejemplares disponibles y prestados.
- Identificación de usuarios con préstamos activos.
- Navegación hacia el detalle de los usuarios.

### Usuarios y préstamos

- Consulta de usuarios registrados.
- Búsqueda por nombre e identificador.
- Historial individual de préstamos.
- Filtrado por estado del préstamo.
- Visualización de fechas de préstamo, vencimiento y devolución.
- Navegación hacia el detalle bibliográfico.

### Experiencia de usuario

- Diseño adaptable a dispositivos móviles y escritorio.
- Identidad visual basada en tonos verdes, marfil y dorado.
- Portadas bibliográficas generadas mediante estilos CSS.
- Portadas compactas de 160 píxeles en las tarjetas del catálogo.
- Portadas verticales en el detalle bibliográfico.
- Cuadrícula responsiva de hasta cuatro columnas.
- Encabezado móvil compacto con menú desplegable.
- Validación visual de la compilación productiva en escritorio y resolución móvil de 375 × 812 píxeles.
- Estados reutilizables de carga, error y ausencia de resultados.
- Reintentos ante errores recuperables.
- Página 404 personalizada.
- Reinicio del desplazamiento al cambiar de página.
- Conservación del desplazamiento al modificar filtros de género.

## 4. Datos de demostración

| Indicador | Cantidad |
|---|---:|
| Géneros literarios | 6 |
| Libros | 36 |
| Ejemplares totales | 143 |
| Ejemplares disponibles | 125 |
| Ejemplares prestados | 18 |
| Usuarios registrados | 12 |
| Préstamos registrados | 24 |
| Préstamos activos | 18 |
| Préstamos devueltos | 6 |

La disponibilidad bibliográfica se calcula a partir de los préstamos activos. Los datos se mantienen relacionados mediante identificadores bibliográficos y de usuarios.

## 5. Tecnologías utilizadas

| Tecnología | Versión | Propósito |
|---|---|---|
| React | 19.3.1 | Interfaz de usuario |
| Vite | 8.4.4 | Desarrollo y compilación |
| Redux Toolkit | 2.16.0 | Gestión centralizada del estado |
| React Router | 7.18.8 | Navegación entre páginas |
| Tailwind CSS | 4.3.5 | Estilos y diseño adaptable |
| MSW | 2.15.0 | Simulación de servicios REST y GraphQL |
| Jest | 30.5.2 | Pruebas unitarias e integración |
| Cypress | 16.6.0 | Pruebas end-to-end |
| ESLint | 10.17.0 | Análisis estático |
| React Testing Library | 16.3.3 | Pruebas de componentes |
| Lucide React | 1.94.0 | Iconografía |
| nyc | 18.0.0 | Informes de cobertura |
| start-server-and-test | 3.0.13 | Automatización de pruebas E2E |

También se utilizan Babel, Istanbul y herramientas complementarias para la transformación, instrumentación y validación del código.

## 6. Arquitectura del proyecto

### Estructura de directorios

```text
src/
├── components/
│   ├── books/
│   ├── common/
│   ├── dashboard/
│   ├── layout/
│   └── users/
├── config/
├── graphql/
├── hooks/
├── layouts/
├── mocks/
│   └── data/
├── pages/
├── services/
├── store/
│   └── slices/
├── tests/
├── utils/
├── App.jsx
├── index.css
└── main.jsx

cypress/
├── e2e/
└── support/

public/
scripts/
```

### Responsabilidades de cada capa

| Directorio | Responsabilidad |
|---|---|
| `components` | Componentes visuales reutilizables |
| `config` | Configuración e inicialización de la aplicación |
| `graphql` | Definición de consultas GraphQL |
| `hooks` | Lógica reutilizable de consulta y recuperación |
| `layouts` | Estructura general de las páginas |
| `mocks` | Datos, repositorio y simulación de servicios |
| `pages` | Vistas asociadas a las rutas |
| `services` | Comunicación HTTP y validación de respuestas |
| `store` | Estado global, reducers, acciones y selectores |
| `tests` | Pruebas unitarias, integración y componentes |
| `utils` | Funciones auxiliares |
| `cypress` | Pruebas ejecutadas en navegador |
| `scripts` | Automatización de controles de calidad |

### Flujo de información

```mermaid
flowchart TD
    A[Componentes y páginas] --> B[Hooks y Redux Toolkit]
    B --> C[Servicios REST y GraphQL]
    C --> D[Cliente HTTP]
    D --> E[Mock Service Worker]
    E --> F[Repositorio bibliotecario]
    F --> G[Datos simulados]
    G --> F
    F --> E
    E --> D
    D --> C
    C --> H[Validadores de respuestas]
    H --> B
    B --> A
```

La separación de responsabilidades facilita el mantenimiento, la reutilización de componentes y la ejecución de pruebas independientes.

## 7. Servicios REST y GraphQL

### Servicios REST

| Método | Endpoint | Descripción |
|---|---|---|
| GET | `/api/genres` | Listado de géneros literarios |
| GET | `/api/books` | Catálogo bibliográfico |
| GET | `/api/books?genre={id}` | Libros asociados a un género |
| GET | `/api/books/{id}` | Detalle de un libro |

Los servicios REST permiten consultar los recursos bibliográficos y obtener información relacionada con la disponibilidad de ejemplares.

### Servicio GraphQL

**Endpoint:** `POST /graphql`

**Operación principal:** `GetUsersWithLoans`

```graphql
query GetUsersWithLoans {
  users {
    id
    name
    loans {
      id
      loanDate
      dueDate
      returnDate
      status
      book {
        id
        title
        author
        isbn
      }
    }
  }
}
```

GraphQL permite recuperar los usuarios junto con sus préstamos y la información bibliográfica asociada mediante una única consulta.

### Simulación de servicios

Mock Service Worker intercepta las solicitudes HTTP en el navegador y proporciona respuestas simuladas.

En Jest se utiliza el servidor de interceptación de MSW para Node.js, permitiendo comprobar los servicios sin depender de infraestructura externa.

No se requiere un servidor backend independiente para ejecutar la demostración.

## 8. Gestión del estado

Redux Toolkit centraliza los datos del catálogo y de los usuarios mediante slices independientes.

La implementación incorpora:

- Store centralizado.
- Acciones asíncronas mediante `createAsyncThunk`.
- Reducers independientes.
- Selectores memoizados.
- Prevención de solicitudes duplicadas mientras existe una consulta en curso.
- Estados de carga y recuperación ante errores.

### Estados de consulta

| Estado | Descripción |
|---|---|
| `idle` | Consulta todavía no iniciada |
| `loading` | Consulta en ejecución |
| `succeeded` | Consulta completada correctamente |
| `failed` | Consulta finalizada con error |

Los selectores permiten obtener estadísticas e información derivada sin duplicar innecesariamente el estado.

La aplicación no requiere persistencia mediante localStorage, autenticación ni almacenamiento de información personal.

## 9. Gestión de errores y validación

La capa de servicios distingue diferentes categorías de errores.

| Categoría | Descripción |
|---|---|
| `NETWORK` | Error de conexión con el servicio |
| `HTTP` | Respuesta HTTP no satisfactoria |
| `GRAPHQL` | Error informado por el servicio GraphQL |
| `DATA` | Respuesta con estructura o datos inválidos |
| `UNKNOWN` | Error inesperado |

Los validadores comprueban:

- Campos obligatorios.
- Identificadores bibliográficos.
- Identificadores de usuarios.
- Consistencia de ejemplares disponibles y prestados.
- Estructura de los préstamos.
- Estados de préstamo válidos.
- Fechas de devolución según el estado del préstamo.

La interfaz presenta mensajes comprensibles y permite reintentar las consultas cuando corresponde.

El arranque de MSW se controla antes de renderizar la aplicación. Si la inicialización falla, se presenta un estado de error con una opción de reintento.

## 10. Instalación y ejecución

### Entorno validado

- Node.js: v24.21.0.
- npm: 11.19.0.
- Git: 2.45.1.
- Sistema operativo de desarrollo: Windows.

### Instalación reproducible

Desde la carpeta raíz del proyecto:

```bash
npm ci
```

### Servidor de desarrollo

```bash
npm run dev
```

Dirección local:

http://localhost:5173/

### Compilación productiva

```bash
npm run build
```

Los archivos compilados se generan en el directorio `dist/`.

### Vista previa de producción

```bash
npm run preview
```

Dirección local:

http://localhost:4173/

### Variables de entorno

| Variable | Propósito |
|---|---|
| `VITE_ENABLE_MOCKS` | Habilita los servicios simulados |
| `VITE_API_BASE_URL` | Base opcional para las solicitudes HTTP |
| `VITE_E2E` | Habilita controles específicos de pruebas E2E |
| `CYPRESS_COVERAGE` | Activa la instrumentación de cobertura E2E |

Los entornos de desarrollo y producción utilizan MSW para proporcionar una demostración autónoma.

No se requieren claves API ni credenciales.

## 11. Pruebas automatizadas

### Resultados de la regresión final

| Herramienta | Suites o especificaciones | Pruebas aprobadas | Pruebas fallidas |
|---|---:|---:|---:|
| Jest | 23 | 320 | 0 |
| Cypress | 6 | 20 | 0 |
| **Total** | **29** | **340** | **0** |

Todas las pruebas de la regresión final fueron aprobadas.

### Pruebas unitarias y de integración con Jest

Las pruebas incluyen:

- Validadores y funciones auxiliares.
- Repositorio bibliotecario.
- Configuración de entornos.
- Inicialización de MSW.
- Servicios REST y GraphQL.
- Cliente HTTP.
- Clasificación de errores.
- Store, slices y selectores Redux.
- Hooks personalizados.
- Componentes reutilizables.
- Información bibliográfica completa en las tarjetas.
- Consistencia de cantidades de ejemplares y usuarios prestatarios.
- Estados con y sin préstamos activos.
- Páginas y navegación.
- Integridad de identificadores.
- Respuestas incompletas.
- Errores de conexión y respuestas HTTP 500.
- Recuperación mediante reintentos.
- Regresiones funcionales de componentes y navegación en JSDOM.

Ejecutar las pruebas:

```bash
npm test
```

Ejecutar las pruebas con cobertura:

```bash
npm run test:coverage
```

Ejecutar en modo observación:

```bash
npm run test:watch
```

### Pruebas end-to-end con Cypress

| Especificación | Pruebas |
|---|---:|
| `catalog.cy.js` | 5 |
| `catalogRequirements.cy.js` | 4 |
| `dashboard.cy.js` | 3 |
| `infrastructure.cy.js` | 2 |
| `resilience.cy.js` | 3 |
| `users.cy.js` | 3 |
| **Total** | **20** |

Las pruebas comprueban flujos completos de navegación, búsqueda, filtros, consulta de préstamos, inicialización y recuperación ante errores.

Ejecución automatizada con Electron:

```bash
npm run test:e2e
```

Ejecución alternativa con Google Chrome instalado:

```bash
npm run test:e2e:chrome
```

Ejecución interactiva:

```bash
npm run test:e2e:open
```

La regresión final se ejecutó correctamente con Chrome 159 en modo headless. Electron también permanece disponible como navegador predeterminado.

El inicio y la detención del servidor de desarrollo se automatizan mediante start-server-and-test.

## 12. Cobertura de código

### Resultados definitivos

| Métrica | Jest | Umbral Jest | Cypress | Umbral Cypress |
|---|---:|---:|---:|---:|
| Sentencias | 96.01% | 95% | 91.33% | 90% |
| Ramas | 97.87% | 90% | 83.75% | 80% |
| Funciones | 95.52% | 95% | 93.23% | 90% |
| Líneas | 95.86% | 95% | 91.39% | 90% |

**Resultado: 8 de 8 controles de cobertura aprobados.**

### Interpretación de los resultados

Los informes de Jest y Cypress se evalúan de manera independiente porque utilizan procesos de instrumentación y transformación diferentes.

Algunos archivos JSX presentan discrepancias en la representación de cobertura E2E. Por este motivo no se calcula un porcentaje combinado.

Los archivos de arranque del navegador se comprueban mediante Cypress, mientras que la lógica de inicialización también cuenta con pruebas Jest.

### Informes HTML

| Herramienta | Informe |
|---|---|
| Jest | `coverage/index.html` |
| Cypress | `coverage-e2e/index.html` |

Los informes se generan localmente y se excluyen del control de versiones.

Generar el informe E2E:

```bash
npm run test:e2e:coverage
```

Comprobar los umbrales de cobertura:

```bash
npm run coverage:check
```

## 13. Control de calidad

### Análisis estático

```bash
npm run lint -- --max-warnings=0
```

Resultado de la validación final:

- Cero errores.
- Cero advertencias.

### Validación integral

```bash
npm run test:all
```

Este comando automatiza:

1. Análisis estático mediante ESLint.
2. Pruebas Jest con cobertura.
3. Pruebas Cypress.
4. Generación del informe de cobertura E2E.
5. Comprobación de los umbrales establecidos.
6. Compilación productiva.

El proceso permite comprobar la estabilidad del proyecto antes de realizar una publicación.

## 14. Seguridad y dependencias

### Auditoría productiva

```bash
npm audit --omit=dev
```

### Auditoría completa

```bash
npm audit
```

### Resultados de la auditoría final

| Categoría | Vulnerabilidades |
|---|---:|
| Dependencias productivas | 0 |
| Severidad baja | 0 |
| Severidad moderada en desarrollo | 21 |
| Severidad alta | 0 |
| Severidad crítica | 0 |

Las vulnerabilidades moderadas detectadas están relacionadas con dependencias de las herramientas de pruebas y cobertura, incluyendo las cadenas de dependencia de glob y minimatch.

La corrección forzada propuesta por npm implica cambios incompatibles en las herramientas de cobertura. Se conserva la configuración validada y se documenta esta limitación.

No se utiliza `npm audit fix --force`.

MSW permanece como dependencia productiva porque la aplicación publicada necesita los servicios simulados para funcionar sin un backend independiente.

## 15. Optimización productiva

Se utiliza Code Splitting mediante Rolldown para distribuir las dependencias de simulación y GraphQL en archivos independientes.

### Resultados

| Indicador | Antes | Después |
|---|---:|---:|
| Mayor chunk JavaScript | 621.53 kB | 448.47 kB |
| Advertencias de tamaño | 1 | 0 |

La reducción del mayor chunk es aproximadamente del **27.84%**.

### Compilación final

| Recurso | Tamaño | Tamaño gzip |
|---|---:|---:|
| HTML | 0.66 kB | 0.39 kB |
| CSS | 30.26 kB | 6.12 kB |
| GraphQL vendor | 175.80 kB | 44.35 kB |
| Aplicación principal | 330.08 kB | 105.00 kB |
| MSW browser | 448.47 kB | 167.86 kB |

La compilación final se completó correctamente en 628ms.

Este tiempo corresponde a una ejecución local y no constituye un benchmark de rendimiento.

La instrumentación E2E se activa exclusivamente para las pruebas y no forma parte de la compilación productiva normal.

## 16. Despliegue

<!-- DEPLOYMENT-VERIFICATION:START -->

### Publicacion y acceso publico

| Recurso | Enlace |
| --- | --- |
| Repositorio GitHub | [Codigo fuente](https://github.com/fiofiora1412-cmyk/biblioteca-bastian-conejeros-pfy2202) |
| Aplicacion en produccion | [Lecturas para Todos](https://fiofiora1412-cmyk.github.io/biblioteca-bastian-conejeros-pfy2202/) |
| Automatizacion CI/CD | [GitHub Actions](https://github.com/fiofiora1412-cmyk/biblioteca-bastian-conejeros-pfy2202/actions) |

### Despliegue automatizado

El proyecto utiliza GitHub Actions y GitHub Pages para automatizar la
validacion, compilacion y publicacion de la aplicacion.

El workflow `.github/workflows/deploy.yml` ejecuta las siguientes etapas:

1. Descarga del codigo fuente.
2. Configuracion de Node.js 24.
3. Instalacion reproducible mediante `npm ci`.
4. Validacion ESLint sin advertencias.
5. Ejecucion de pruebas Jest con cobertura.
6. Compilacion de produccion mediante Vite.
7. Verificacion de los artefactos generados.
8. Publicacion del directorio `dist` en GitHub Pages.

El workflow se activa mediante cambios publicados en la rama `main`
y admite ejecucion manual.

La primera ejecucion del despliegue finalizo satisfactoriamente
con estado **Success**.

### Validacion de servicios en produccion

La aplicacion fue comprobada desde su dominio publico mediante
las herramientas de desarrollo del navegador.

| Servicio | Metodo | Estado observado |
| --- | --- | --- |
| Documento HTML | GET | HTTP 200 |
| JavaScript y CSS | GET | HTTP 200 |
| Catalogo bibliografico REST | GET | HTTP 200 |
| Generos literarios REST | GET | HTTP 200 |
| Detalle bibliografico REST | GET | HTTP 200 |
| Usuarios y prestamos GraphQL | POST | HTTP 200 |
| Intercepcion mediante MSW | Service Worker | Operativa |
| Interfaz adaptable | 375 x 812 px | Verificada |

Los servicios REST y GraphQL utilizan respuestas simuladas mediante
Mock Service Worker. No requieren un servidor backend externo.

### Resultados finales de calidad

| Indicador | Resultado |
| --- | --- |
| Pruebas Jest | 320/320 |
| Suites Jest | 23/23 |
| Pruebas Cypress | 20/20 |
| Suites Cypress | 6/6 |
| Total de pruebas automatizadas | 340/340 |
| Cobertura de sentencias Jest | 96,01 % |
| Cobertura de sentencias Cypress | 91,33 % |
| Controles de cobertura | 8/8 |
| Validacion visual local | 12/12 |
| ESLint | Sin errores ni advertencias |
| Vulnerabilidades de produccion | 0 en la auditoria realizada |
| Compilacion de produccion | Exitosa |
| Despliegue GitHub Pages | Exitoso |

Las pruebas Cypress fueron ejecutadas localmente. El workflow de
despliegue ejecuta ESLint, Jest y la compilacion de produccion.

### Observaciones tecnicas del despliegue

- GitHub Actions registro advertencias de obsolescencia del entorno
  Node.js 20 utilizado originalmente por algunas acciones oficiales.
  La ejecucion finalizo satisfactoriamente bajo Node.js 24.
- El navegador registro una solicitud adicional de `favicon.ico`
  con respuesta HTTP 404. No se observo impacto sobre las
  funcionalidades bibliotecarias ni las integraciones de servicios.
- Se conserva la version funcional validada, evitando modificaciones
  innecesarias antes de la entrega academica.

<!-- DEPLOYMENT-VERIFICATION:END -->


La aplicación está preparada para alojamiento estático mediante GitHub Pages.

Se utiliza HashRouter para permitir la navegación entre rutas sin requerir reglas de redirección de un servidor backend.

La compilación se genera en `dist/` e incluye el Service Worker necesario para la simulación de los servicios.

### Rutas disponibles

| Ruta | Vista |
|---|---|
| `/` | Panel principal |
| `/catalogo` | Catálogo bibliográfico |
| `/catalogo/:id` | Detalle bibliográfico |
| `/usuarios` | Usuarios y préstamos |
| `/usuarios/:id` | Historial individual de préstamos |
| `*` | Página no encontrada |

Las rutas se gestionan mediante el fragmento hash de la URL.

## 17. Alcance y limitaciones

- Aplicación académica orientada a la consulta bibliotecaria.
- Servicios REST y GraphQL simulados mediante MSW.
- Datos de demostración sin información personal real.
- Sin operaciones de escritura sobre una base de datos real.
- Sin autenticación ni gestión de credenciales.
- Coberturas Jest y Cypress evaluadas de forma independiente.
- Vulnerabilidades moderadas de desarrollo documentadas.
- No se ha realizado una auditoría formal de accesibilidad ni una evaluación de rendimiento bajo carga.

## 18. Resumen de resultados

| Indicador | Resultado |
|---|---:|
| Pruebas automatizadas aprobadas | 340/340 |
| Suites Jest aprobadas | 23/23 |
| Especificaciones Cypress aprobadas | 6/6 |
| Cobertura de sentencias Jest | 96.01% |
| Cobertura de sentencias Cypress | 91.33% |
| Controles de cobertura aprobados | 8/8 |
| Criterios de revisión visual aprobados | 12/12 |
| Resolución móvil verificada | 375 × 812 px |
| Errores ESLint | 0 |
| Advertencias ESLint | 0 |
| Vulnerabilidades productivas | 0 |
| Advertencias de compilación por tamaño | 0 |
| Reducción del mayor chunk JavaScript | 27.84% |

## 19. Autor

**Bastián Conejeros**

Duoc UC

Desarrollo Frontend II — PFY2202

Evaluación Final Transversal — Semana 9 — 2026

---

Proyecto desarrollado con fines académicos.