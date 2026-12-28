# Destino Indomable

RPG de acción en pixel art que se juega en el navegador, con controles táctiles o teclado.

Rocco Valente lleva dentro un espíritu de combate que aparece detrás de él y lanza ráfagas de puñetazos. Cada jefe de caverna que vences despierta un espíritu nuevo y más fuerte (seis en total), que sube de nivel y despierta dos veces.

## Cómo jugar

Abre `index.html` en el navegador. Es un solo archivo, no necesita instalar nada.

- **Ráfaga** (mantener, tecla R): ráfaga de golpes del espíritu, gasta energía.
- **Técnica** (tecla T): técnica especial del espíritu. Mantenla para posar y llenar la barra de Pose, y suéltala para una técnica potenciada.
- **Cambiar** (tecla C): cambia entre el espíritu al frente y el de apoyo.
- Los jefes tienen una guardia celeste: rómpela para dejarlos aturdidos y hacerles más daño.

La partida se guarda en el navegador (clave `destinoInd_v1`).

## Cómo está armado

- `index.html`: el juego completo, listo para jugar.
- `base/ecos.html`: el motor base (Ecos del Alba).
- `src/guardianes.js`: los espíritus de combate, la barra de Pose, la guardia de jefes y el cambio de espíritu.
- `src/hero.js`: el dibujo y las poses de Rocco.
- `build.py`: arma `index.html` desde la base y `src/`.

Para volver a armar el juego después de cambiar algo:

```
python3 build.py
```

## Jugar desde GitHub

Si activas GitHub Pages en este repositorio (Settings > Pages, rama `main`, carpeta raíz), el juego queda en `https://marceloarriazax-stack.github.io/jojos/`.
