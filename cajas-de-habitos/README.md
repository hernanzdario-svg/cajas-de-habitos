# Cajas de hábitos

Tablero de hábitos y tareas en el navegador, con arrastrar y soltar entre columnas y racha de días.

## Cómo funciona

- Añade un hábito o tarea desde el campo de arriba; entra en la columna **Pendiente**.
- Arrastra las cajas entre **Pendiente**, **Hoy** y **Hecho** según avances.
- Al mover una caja a **Hecho** por primera vez en el día, suma un día a tu racha 🔥 y lanza confeti.
- Los datos se guardan en `localStorage`, así que se mantienen entre sesiones en el mismo navegador.
- La racha se reinicia a 0 si pasa más de un día sin completar ninguna caja.

## Uso local

No requiere instalación. Sirve la carpeta con cualquier servidor estático, por ejemplo:

```bash
python3 -m http.server 8934 --directory cajas-de-habitos
```

Y abre `http://localhost:8934`.

## Archivos

- `index.html` — estructura del tablero.
- `style.css` — estilos.
- `script.js` — lógica de tareas, racha y confeti.
