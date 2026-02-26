# Sistema Electoral PREP

Sistema de gestión electoral integral basado en datos oficiales del PREP (Programa de Resultados Electorales Preliminares). Plataforma multi-tenant con procesamiento de datos en tiempo real, análisis de sentimiento con IA y gestión completa de campañas políticas.

## 🌟 Características Principales

- **🏛️ Multi-Tenant**: 5 niveles de acceso (Super Admin, Admin, Analista, Marketing, Brigadista)
- **📊 Procesamiento PREP**: Carga y análisis de datos oficiales electorales
- **📱 Modo Offline**: Los brigadistas pueden trabajar sin conexión a internet
- **🔄 Sincronización Automática**: Los datos se sincronizan cuando hay conexión
- **👁️ Monitoreo en Tiempo Real**: Super Admin puede ver toda la actividad del sistema
- **📥 Exportación de INEs**: Descarga de datos por municipio, sección o casilla
- **📈 Proyecciones Electorales**: Cálculo de votos necesarios para ganar

## 🚀 Inicio Rápido

### Requisitos Previos
- Node.js 18.x o superior
- npm 9.x o superior

### Instalación

```bash
# Clonar el repositorio
git clone https://github.com/TU_USUARIO/sistema-prep.git
cd sistema-prep

# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev
```

La aplicación estará disponible en `http://localhost:5173`

## 📋 Scripts Disponibles

| Comando | Descripción |
|---------|-------------|
| `npm run dev` | Inicia servidor de desarrollo |
| `npm run build` | Compila para producción |
| `npm run preview` | Previsualiza build de producción |
| `npm run lint` | Ejecuta linter |
| `npm run typecheck` | Verifica tipos de TypeScript |
| `npm run netlify:deploy` | Deploy manual a Netlify |

## 🏗️ Deploy

### Opción 1: Netlify (Recomendado - Auto Deploy)

1. **Conectar a GitHub**:
   - Ve a [netlify.com](https://netlify.com)
   - Haz clic en "Add new site" → "Import from Git"
   - Selecciona tu repositorio de GitHub

2. **Configurar Build**:
   - Build command: `npm run build`
   - Publish directory: `dist`

3. **¡Listo!** Cada push a `main` hará deploy automático.

📖 **Guía detallada**: Ver [NETLIFY_DEPLOY.md](../NETLIFY_DEPLOY.md)

### Opción 2: Deploy Manual

```bash
# Build de producción
npm run build

# Deploy a Netlify
npm run netlify:deploy
```

## 👥 Accesos de Demo

| Rol | Email | Contraseña | Acceso |
|-----|-------|------------|--------|
| **Super Admin** | ceo@prep.mx | ceo123 | Escribe "prep" en el login |
| Admin | admin@partido.mx | admin123 | Directo |
| Analista | analista@partido.mx | analista123 | Directo |
| Marketing | marketing@partido.mx | marketing123 | Directo |
| Brigadista | brigadista@partido.mx | brigadista123 | Directo |

## 📁 Estructura del Proyecto

```
app/
├── .github/
│   └── workflows/
│       └── deploy.yml          # GitHub Actions para auto-deploy
├── src/
│   ├── components/             # Componentes reutilizables
│   │   └── ui/                 # Componentes shadcn/ui
│   ├── hooks/                  # Custom hooks
│   ├── sections/               # Secciones principales
│   │   ├── super/              # Dashboard Super Admin
│   │   ├── admin/              # Dashboard Admin
│   │   ├── analyst/            # Dashboard Analista
│   │   ├── marketing/          # Dashboard Marketing
│   │   └── brigadista/         # Dashboard Brigadista
│   ├── stores/                 # Estado global (Zustand)
│   ├── types/                  # Tipos TypeScript
│   └── utils/                  # Utilidades
├── netlify.toml                # Configuración de Netlify
├── package.json
├── vite.config.ts
└── README.md
```

## ⚙️ Configuración

### Variables de Entorno

Crea un archivo `.env.local` en la raíz del proyecto:

```env
VITE_APP_NAME=Sistema Electoral PREP
VITE_APP_VERSION=1.0.0
VITE_API_URL=https://api.tuservidor.com
```

### Configuración de Netlify

El archivo `netlify.toml` ya incluye:
- Comando de build
- Redirecciones para SPA
- Headers de seguridad
- Cache de archivos estáticos

## 🛠️ Tecnologías

- **Frontend**: React 19 + TypeScript
- **Build Tool**: Vite 7
- **Estilos**: Tailwind CSS + shadcn/ui
- **Estado**: Zustand
- **Gráficos**: Recharts
- **Mapas**: Leaflet
- **Fechas**: date-fns
- **Notificaciones**: Sonner

## 📝 Funcionalidades por Rol

### Super Admin
- Gestión de usuarios (crear, editar, eliminar)
- Carga de archivos PREP
- Exportación de INEs
- Monitoreo en tiempo real de todos los dashboards
- Gestión de workspaces

### Admin
- Configuración de workspace
- Asignación de secciones
- Visualización de proyecciones electorales
- Gestión de brigadistas

### Analista
- Comparativa de datos PREP vs campaña actual
- Análisis por secciones y casillas
- Mapas de calor
- Reportes detallados

### Marketing
- Análisis de sentimiento con IA
- Nube de palabras
- Propuestas más mencionadas
- Reportes de percepción

### Brigadista
- Registro de simpatizantes (modo offline)
- Captura de fotos de INE
- Visualización de datos históricos por sección
- Sincronización automática

## 🔒 Seguridad

- Acceso oculto para Super Admin
- Autenticación por rol
- Datos persistidos localmente (offline)
- Headers de seguridad configurados

## 🤝 Contribuir

1. Fork el repositorio
2. Crea una rama (`git checkout -b feature/nueva-funcionalidad`)
3. Commit tus cambios (`git commit -am 'Agrega nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto es privado y confidencial.

## 📞 Soporte

Para soporte o preguntas, contacta al equipo de desarrollo.

---

**Versión**: 1.0.0  
**Última actualización**: 2025
