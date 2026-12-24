# PROYECTO — El hilo de luz

Regalo de Navidad interactivo en español para mi pareja: una historia contada con scroll, fotos e interacciones.

> **Regla de trabajo:** Leer `PROYECTO.md` junto con `DESIGN.md` antes de cada paso. Si se contradicen, **manda `PROYECTO.md`**. Hacer solo lo que pide cada paso.

---

## Concepto

**"El hilo de luz"**: un cable de luces recorre la historia. Cada año es un bombillo que se enciende. Al final, el cable forma un árbol decorado con nuestras fotos.

---

## Escenas (en este orden)

1. **Inicio**
2. **El comienzo**
3. **Los años**
4. **¿Te acuerdas?**
5. **Lo que amo de ti**
6. **La carta**
7. **Nuestro árbol**

---

## Diseño

- **Referencia (`DESIGN.md`)**: Usar colores, títulos gigantes, píldoras y líneas punteadas de `DESIGN.md`. Ignorar su marca, productos y textos.
- **Tipografía**: Fuentes locales instaladas con `@fontsource`:
  - **Antonio** para títulos.
  - **Inter** para textos.
- **Títulos**: `clamp(72px, 24vw, 195px)`; más pequeños si la frase es larga. `line-height` mínimo de `0.95` para no cortar tildes ni `Ñ`.
- **Mensajes y contraste**: `18px` o más, interlineado `1.5`, color `#faae33` sobre `#823513`, `#402011` o `#281006`. **Nunca texto café sobre óxido.**
- **Fotografías**: Grandes, a color, `border-radius: 6px`.
- **Motivos gráficos**: Marcas de agua sutiles de pino, acebo y muérdago.
- **Estilo plano**: Sin sombras, resplandores ni degradados.
  - Bombillo apagado: solo contorno.
  - Bombillo encendido: dorado sólido con pequeños rayos lineales.

---

## Avance y narrativa

- **Scroll libre**: No bloquear el scroll.
- **Desbloqueo progresivo**: La escena siguiente no se muestra hasta completar la actual. Al mostrarla, ejecutar `ScrollTrigger.refresh()` y desplazar hacia ella.
- **Ayuda en dinámicas**: Cada dinámica tiene una instrucción corta. Tras 12 segundos sin interacción aparece un enlace discreto: `"Seguir"`.
- **Persistencia**: Guardar el progreso en `localStorage` envuelto en `try/catch`.

---

## Técnica

- **Stack**: Vite, TypeScript, GSAP con `ScrollTrigger` y CSS propio. Sin backend.
- **Responsive**: Enfoque *mobile-first* a `390px`, luego escritorio (`1440px`). Usar unidades `svh`.
- **Rendimiento**: Animar sobre todo `transform` y `opacity`.
- **Accesibilidad**: Botones de `44px` mínimo, navegación completa con teclado, textos alternativos en imágenes y soporte para `prefers-reduced-motion`.
- **Contenido provisional**: No inventar recuerdos nuestros; marcar los textos provisionales con `[EDITAR]`.
- **Privacidad / sorpresa**: Incluir etiqueta `<meta name="robots" content="noindex, nofollow">` y un título de pestaña que no arruine la sorpresa.
- **Atajo de desarrollo**: Solo en desarrollo (`import.meta.env.DEV`), `?escena=1` hasta `?escena=7` abre directamente esa escena.
