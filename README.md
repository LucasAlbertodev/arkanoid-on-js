# Arkanoid

**Español** | [English](README.en.md)

Clon de Arkanoid (Breakout) para el navegador, hecho con HTML, CSS y JavaScript puros, **sin dependencias**. No requiere instalación: se abre un archivo y se juega.

- Diez niveles con velocidad creciente. Los niveles del 4 al 10 cambian en cada partida.
- Selección libre del nivel inicial.
- Control con teclado o ratón.
- Explosiones animadas y efectos de sonido.

## Contenido

1. [Instalación](#instalación)
2. [Cómo jugar](#cómo-jugar)
3. [Solución de problemas](#solución-de-problemas)
4. [Arquitectura](#arquitectura)
5. [Proceso de desarrollo](#proceso-de-desarrollo)
6. [Estado y limitaciones](#estado-y-limitaciones)
7. [Créditos](#créditos)
8. [Licencia](#licencia)

## Instalación

**Requisitos:** un ordenador con un navegador de escritorio actualizado. No hacen falta Node.js, un servidor ni conexión a internet después de la descarga.

1. Descargue el proyecto de una de estas formas:
   - **ZIP:** en la [página del repositorio](https://github.com/LucasAlbertodev/arkanoid-on-js), pulse **Code → Download ZIP** y descomprima el archivo.
   - **Git:**

     ```bash
     git clone https://github.com/LucasAlbertodev/arkanoid-on-js.git
     ```

2. Abra la carpeta y haga doble clic en `index.html`.
3. Compruebe que aparece la pantalla **Select a level**. El juego está listo.

Mantenga juntos todos los archivos: `index.html` necesita la carpeta `assets`. Para desinstalar el juego, borre la carpeta.

## Cómo jugar

**Objetivo:** romper todos los bloques de cada nivel sin dejar caer la bola.

1. Elija un nivel.
2. Lance la bola.
3. Mueva la pala para devolverla. Al romper el último bloque comienza el nivel siguiente.

### Controles

Los textos del juego están en inglés.

| Momento | Teclado | Ratón |
| --- | --- | --- |
| Elegir nivel | Flechas para moverse, Enter o Espacio para empezar | Clic en un nivel |
| Lanzar la bola | Espacio | Clic |
| Mover la pala | Flechas izquierda y derecha | Mover el ratón sobre el juego |
| Salir de la pantalla final | Enter | Clic |

### Reglas

- Cada partida empieza con 3 vidas y 0 puntos. Ambos se conservan al pasar de nivel.
- Cada bloque se rompe con un golpe y vale 10 puntos.
- Si la bola cae, se pierde una vida. Los bloques rotos y los puntos se mantienen.
- Sin vidas aparece **Game over**. Al superar el nivel 10 aparece **You win!**.
- La bola es un 7 % más rápida en cada nivel.

**Consejo:** el punto de contacto con la pala decide la dirección. En el centro, la bola sube recta; cerca de un borde, sale inclinada hacia ese lado.

## Solución de problemas

| Problema | Solución |
| --- | --- |
| La pantalla del juego está vacía | Compruebe que descomprimió el ZIP completo y que existe `assets/spritesheet-breakout.png`. |
| No hay sonido | Revise el volumen del equipo y que la pestaña no esté silenciada. El juego funciona igual sin sonido. |
| Las teclas no responden | Haga clic en la página para devolverle el foco. |
| El juego no cabe en la pantalla | El área mide 800x600 píxeles fijos. Reduzca el zoom del navegador. |

Si el problema continúa, abra una [incidencia](https://github.com/LucasAlbertodev/arkanoid-on-js/issues) con el navegador, el sistema operativo, los pasos para reproducirlo y los errores de la consola (F12 en la mayoría de los navegadores).

## Arquitectura

| Ruta | Responsabilidad |
| --- | --- |
| `index.html` | Página con el canvas de 800x600. Carga los scripts. |
| `styles.css` | Fondo oscuro y canvas centrado. |
| `game.js` | Toda la lógica: estado, física, niveles, entrada, dibujo y sonido. |
| `assets/` | Imagen de sprites, su script auxiliar y los sonidos. |
| `specs/` | Especificaciones de cada entrega. |
| `CLAUDE.md` | Referencia técnica detallada para trabajar en el código. |

En cada fotograma, `update(dt)` modifica el objeto `state` y después `draw()` lo dibuja sin modificarlo. La partida avanza por estas fases:

```mermaid
stateDiagram-v2
    [*] --> select
    select --> ready: elegir nivel
    ready --> playing: lanzar la bola
    playing --> ready: bola perdida, quedan vidas
    playing --> gameover: última vida perdida
    playing --> clearing: último bloque roto
    clearing --> ready: siguiente nivel
    clearing --> won: nivel 10 superado
    gameover --> select
    won --> select
```

Decisiones técnicas principales:

| Decisión | Motivo |
| --- | --- |
| Scripts clásicos en lugar de módulos ES | Los navegadores bloquean los módulos al abrir la página con doble clic (`file://`). |
| Movimiento basado en el tiempo | El juego va a la misma velocidad en pantallas de 60 Hz y 120 Hz. |
| Un bloque roto por fotograma como máximo | Dos choques simultáneos invertirían la velocidad dos veces y anularían el rebote. |
| 7 % de aumento por nivel en lugar del 15 % inicial | Con el 15 %, la bola podía atravesar la pala en los últimos niveles. |

## Proceso de desarrollo

El proyecto sigue un desarrollo guiado por especificaciones: primero se acuerda qué se va a construir y después se programa.

### Flujo de trabajo

| Etapa | Actividad | Resultado |
| --- | --- | --- |
| 1. Análisis | Definir el objetivo, el alcance y lo que queda fuera | Secciones *Objective* y *Scope* |
| 2. Diseño | Definir datos, fases, decisiones y riesgos | Resto de la especificación en `specs/` |
| 3. Desarrollo | Implementar el plan en pasos pequeños, en una rama | Commits |
| 4. Verificación | Ejecutar las pruebas manuales y los criterios de aceptación | Criterios marcados en la especificación |
| 5. Entrega | Actualizar la documentación e integrar en `main` | Versión jugable |

### Historial de entregas

| Fecha | Entrega | Especificación |
| --- | --- | --- |
| 2026-12-29 | Juego base: tres niveles, vidas, puntuación y pantallas finales | [SPEC 01](specs/01-playable-mvp.md) |
| 2026-12-29 | Explosiones al romper bloques | [SPEC 02](specs/02-block-explosions.md) |
| 2026-12-29 | Sonidos de rebote y rotura | [SPEC 03](specs/03-game-sounds.md) |
| 2026-12-29 | Diez niveles y selección de nivel | [SPEC 04](specs/04-ten-levels.md) |
| 2026-12-30 | Pala reducida a la mitad, de 162 a 81 píxeles | Ajuste sobre SPEC 01 |

Si dos especificaciones se contradicen, prevalece la más reciente.

### Cómo aportar un cambio

1. Cree una rama desde `main`, por ejemplo `feat/pausa`.
2. Si es una función nueva, escriba antes su especificación en `specs/` con el número siguiente y la estructura de las existentes.
3. Edite el código y recargue `index.html` para probarlo. No hay compilación.
4. Verifique el cambio con la lista de abajo.
5. Actualice `CLAUDE.md` y ambos README (español e inglés) si cambia el comportamiento.
6. Use mensajes de [Conventional Commits](https://www.conventionalcommits.org/es/), como `feat: add pause`, y abra un pull request.

### Verificación

El proyecto no tiene pruebas automáticas. Antes de integrar un cambio, compruebe como mínimo que:

- [ ] El juego abre con doble clic y sin errores en la consola.
- [ ] Se puede elegir nivel con el teclado y con el ratón.
- [ ] La pala no sale del área de juego y la bola rebota en paredes, pala y bloques.
- [ ] Romper un bloque suma 10 puntos, con explosión y sonido.
- [ ] Perder la bola resta una vida, y perder la tercera muestra **Game over**.
- [ ] Superar un nivel carga el siguiente, y superar el 10 muestra **You win!**.
- [ ] Se cumplen los criterios de aceptación de la especificación correspondiente.

## Estado y limitaciones

Las cuatro especificaciones están implementadas. Los criterios de aceptación de SPEC 03 están marcados como verificados; los de SPEC 01, 02 y 04 siguen **sin marcar**, pendientes de una revisión formal.

No están implementados:

- Pausa.
- Guardado de puntuaciones o progreso.
- Control táctil y adaptación a pantallas pequeñas.
- Control de volumen o silencio.

## Créditos

- Imagen de sprites: «Made by Petraheim - Credits Appreciated».
- Sonidos: creados con [ElevenLabs](https://elevenlabs.io).

## Licencia

El código se distribuye bajo la [licencia MIT](LICENSE). La imagen de sprites y los sonidos de `assets/` no están cubiertos por ella: la imagen pertenece a su autor y los sonidos están sujetos a las condiciones de ElevenLabs.
