# INSTALUVI

Sitio web corporativo de INSTALUVI — Especialistas en ventanas y puertas de PVC en El Salvador.

## Stack

- HTML5, CSS3, JavaScript ES6+ (Vanilla)
- Firebase Authentication
- Cloud Firestore
- Firebase Analytics
- Cloudinary (subida de imágenes)

**Sin build, sin npm, sin compilación.** Compatible con GitHub Pages, Netlify, Vercel y hosting compartido.

## Estructura

```
Instaluvi/
├── index.html              # Landing principal
├── productos.html          # Catálogo de productos
├── galeria.html            # Galería de proyectos
├── sucursales.html         # Ubicaciones
├── promociones.html        # Promociones activas
├── contacto.html           # Contacto
├── login.html              # Acceso admin
├── admin/                  # Panel administrativo
├── assets/                 # CSS, JS, imágenes
└── firebase/               # Configuración Firebase
```

## Configuración Firebase

1. Proyecto: `instaluvi-3ef4c`
2. Desplegar reglas de Firestore:
   ```bash
   firebase deploy --only firestore:rules
   ```
3. Crear usuario admin en Firebase Console → Authentication → Email/Password

## Cloudinary

- Cloud Name: `dkfmnxxet`
- Upload Preset: `Instal` (modo Unsigned)

## Desarrollo local

```bash
cd Instaluvi
python3 -m http.server 8080
```

Abrir: http://localhost:8080

> Requiere servidor HTTP (no abrir con `file://`) por los ES modules.

## Panel Admin

- URL: `/login.html`
- Módulos: Dashboard, Productos, Galería, Sucursales, Novedades, Promociones, Ajustes
- CRUD completo con subida real de imágenes a Cloudinary

## Colecciones Firestore

| Colección | Campos principales |
|-----------|-------------------|
| `products` | title, description, category, imageUrl, featured, active |
| `gallery` | imageUrl, category, title |
| `branches` | name, address, phone, hours, mapUrl |
| `promotions` | title, description, imageUrl, startDate, endDate, active |
| `news` | title, description, imageUrl, date, featured, active |
| `settings/general` | whatsapp, facebook, instagram, heroTitle, heroSubtitle |

## Deploy

### GitHub Pages
Subir el contenido de la carpeta a la rama `gh-pages` o carpeta `/docs`.

### Netlify
Arrastrar la carpeta o conectar el repositorio. No requiere build command.

### Vercel
Framework Preset: Other. Output Directory: `.`
