# Destino Indomable

RPG de acción en pixel art que se juega en el navegador, con controles táctiles o teclado.

Rocco Valente lleva dentro un espíritu de combate que aparece detrás de él y lanza ráfagas de puñetazos. Cada jefe de caverna que vences despierta un espíritu nuevo y más fuerte (seis en total), que sube de nivel, reparte puntos en velocidad, ataque, rango y crítico, y despierta tres veces (Nv 10, 25 y 35) por el camino que elijas.

**Zombis y el Conde Morvane.** Los enemigos son zombis variados por zona (reptantes, corredores, perros, musgosos, lanzahuesos, acorazados, mineros, de ceniza, de las nieves, geodas) y bichos del Conde (murciélagos de sangre, cuervos podridos, ánimas heladas). El Conde Morvane, un vampiro, apagó la Llama del Alba y mordió a los cinco guardianes: ahora son sus lugartenientes (Glotón el Hinchado, la Viuda de las Raíces, Sir Osario, el Verdugo de Magma y Nivaria, la Dragona sin Muerte), y él es el jefe final. Los dibujos salen de `herramientas/zombis.py` (escribe `sprites/zombis.json`); los nombres, la historia y los diálogos están en `src/zombis.js`. Los ids y los números de los enemigos no cambiaron, así que las partidas y la planilla siguen sirviendo (la planilla cambia sola los nombres viejos por los nuevos).

**Vestuario, poses y grito.** En Menú, Vestuario se compran (en cualquier pueblo) atuendos, peinados y tintes de diseño propio: abrigos largos o cortos con rayas, lunares o zigzag, 8 peinados y 7 tintes. Se ven en el dibujo de Rocco y se guardan en la partida. Rocco tiene 5 poses que cambian solas mientras posa y una pose de victoria al vencer a un jefe. Durante la Ráfaga cada espíritu grita su palabra en ritmo (texto grande y voz sintetizada); se apaga en Ajustes. Código en `src/atuendos.js` y `src/hero.js`.

**Vecinos rescatados y tablón.** En un piso de cada caverna hay un vecino atrapado en una jaula, rodeado de zombis: si los sacas y lo liberas, se muda a un pueblo y abre un servicio (Pina regala pociones, Lina tés y un elixir, Fausto regala dos atuendos únicos y descuentos en el Vestuario, Oriana entrena a tu espíritu, Teo vende una rareza distinta cada día). En Menú, Tablón hay tres retos nuevos cada día (según la fecha del teléfono) que dan oro y, el tercero, una pieza de Vestuario; se cobran en cualquier pueblo. Código en `src/vecinos.js`.

Rocco no usa armas: pelea con dos estilos que le enseñan dos maestros de Alba. El **Maestro Tadeo** enseña el **Aliento del Alba** (puños que se hacen más fuertes, rápidos y resistentes mientras más llena está la barra de aliento) y **Valka la Lanzadora** enseña la **Órbita de Acero** (una esfera que atraviesa a los enemigos y vuelve a la mano). Cada estilo tiene su propio árbol de 85 formas.

**Árboles por atributo.** Los estilos y los espíritus evolucionan según cuatro atributos: velocidad, ataque, rango y crítico. La primera evolución elige uno (4 formas); cada forma se abre en 4 más mezclando un segundo atributo (16 combinaciones, como ataque + rango), y cada combinación se abre otra vez en 4 (64 formas finales). Las ramas nunca se juntan y el primer atributo elegido pesa más. Cada nivel de un estilo da 1 punto de mejora (+3 a un atributo) y cada nivel de un espíritu da 2 puntos. Los elementos (fuego, hielo, rayo, viento, luz) siguen como atributos que se suben fundiendo materiales, sin gastar puntos, y ninguna evolución los pide. Cada camino de espíritu tiene su propio dibujo: el primer atributo cambia la silueta, el segundo agrega un accesorio y el tercero un aura. Las partidas anteriores pasan al camino de ataque (estilos) o al camino propio de cada espíritu. Cada pueblo tiene casas, puestos y gente con su propio estilo.

## Cómo jugar

Abre `index.html` en el navegador. Es un solo archivo, no necesita instalar nada.

- **Atacar** (Espacio o J): puñetazos con el Aliento del Alba, o lanzar la esfera con la Órbita de Acero. Mantén y suelta para el golpe cargado: patada giratoria o Puño del Alba (gasta 35 de aliento), o esfera que gira en el extremo.
- **Cambiar de estilo** (tocar el nombre del estilo arriba a la izquierda, o tecla X).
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
- `src/estilos_datos.js` y `src/estilos_nombres.js`: los números y los nombres de los dos estilos de lucha (reemplazan a las armas del motor base).
- `src/estilos.js`: cómo pelean los estilos (aliento, Puño del Alba, esfera que va y vuelve), su menú, sus iconos y el paso de las armas de partidas viejas al Aliento del Alba.
- `src/pueblos.js`: los maestros, la gente de cada pueblo, sus conversaciones y las casas y puestos con el estilo de cada pueblo.
- `datos/estadisticas.xlsx`: la planilla con los números del juego (espíritus, enemigos, jefes, estilos y zonas).
- `datos/enemigos_nuevos.json` y `sprites/`: los enemigos dibujados con el generador de sprites.
- `datos/mapas.json` y `mapas/`: los pisos de mazmorra diseñados con el generador de mapas.
- `herramientas/`: el taller en Python (abajo).
- `build.py`: arma `index.html` desde la base, `src/`, la planilla, los sprites y los mapas.

Para volver a armar el juego después de cambiar algo:

```
python3 build.py
```

## Herramientas en Python

Necesitas Python 3 y dos librerías (una sola vez):

```
python3 -m pip install -r herramientas/requisitos.txt
```

Las pruebas y la calibración del simulador además necesitan [Node.js](https://nodejs.org), porque abren el juego de verdad.

### 1. Planilla de estadísticas

```
python3 herramientas/planilla.py revisar
```

Abre `datos/estadisticas.xlsx` en Excel, LibreOffice o Google Sheets (bajándola como .xlsx). Las columnas amarillas se pueden cambiar: vida, ataque, velocidad y experiencia de enemigos y jefes, daño y recargas de los espíritus, los dos estilos de lucha (daño, rapidez, aliento, alcance y giro de la esfera), qué enemigos salen en cada zona y unos ajustes globales (por ejemplo, multiplicar la vida de todos los jefes). Las grises son solo para mirar. Guarda la planilla en el mismo lugar y corre `python3 build.py`: el juego queda con tus números. Si algo está mal escrito (una letra donde va un número, un enemigo que no existe), `build.py` te dice en qué hoja, fila y columna.

`python3 herramientas/planilla.py exportar --forzar` vuelve a crear la planilla con los números originales del código (pierdes tus cambios).

### 2. Simulador de balance

```
python3 herramientas/simulador.py
python3 herramientas/simulador.py --ajustar
python3 herramientas/simulador.py --aplicar
python3 herramientas/simulador.py --calibrar
```

Simula miles de peleas con las fórmulas del juego (vida, daño, defensa, guardia de los jefes, fases, ráfagas y técnicas de los espíritus, pociones) para tres tipos de jugador: novato, promedio y experto. Para cada jefe dice cuántas veces gana cada uno, cuánto dura la pelea, cuántas pociones gasta y cuánto daño hace el espíritu. Para cada enemigo dice cuántos golpes necesita Rocco para matarlo y cuántos golpes suyos aguanta.

- `--ajustar` calcula cuánto cambiar la vida y el ataque de lo que quedó fuera de la meta (las metas están al principio de `simulador.py`).
- `--aplicar` escribe esos ajustes en la planilla. Después corre `python3 build.py`.
- `--calibrar` juega a los 5 jefes en el juego de verdad con un jugador automático que persigue y pega sin esquivar, y ajusta el modelo a lo que pasa en el juego (los jefes que saltan, vuelan o embisten son más difíciles de pegar). Deja el resultado en `herramientas/calibracion.json`.
- `--informe archivo.md` guarda el informe.

Es un modelo, no el juego: sirve para comparar jefes entre sí y para ver si un cambio va para el lado correcto. Los supuestos (estilo de lucha y su forma, armadura, nivel del espíritu y pociones con que llega Rocco a cada jefe) están en `PERFILES`, al principio del archivo, y se pueden cambiar.

### 3. Generador de sprites

```
python3 herramientas/sprites.py
python3 herramientas/sprites.py --instalar
```

Dibuja por código criaturas en pixel art con sombreado de varios tonos (las sombras se van al azul y las luces al amarillo), tramado, contorno selectivo, líneas entre partes y brillos, y arma sus animaciones: quieto, caminar, ataque y golpe. Deja en `sprites/` la hoja del juego (`<nombre>.png`, cuadros de 32×32) y una vista grande para mirarla (`<nombre>_vista.png`). Con `--instalar` las agrega al juego como enemigos nuevos (estadísticas en `datos/enemigos_nuevos.json`, filas nuevas en la planilla y su zona).

Para inventar una criatura nueva, copia una de las funciones de `RECETAS` en `sprites.py` (por ejemplo `escarabajo`) y cambia formas, colores y movimientos.

### 4. Generador de mapas de cavernas

```
python3 herramientas/mapas.py
python3 herramientas/mapas.py --semilla 5
python3 herramientas/mapas.py --solo 2:3
```

Crea pisos de mazmorra con forma de caverna: cámaras y pasadizos naturales, algunas salas talladas, pinchos atravesando los pasillos por donde sí o sí hay que pasar, rejillas de fuego en las cámaras grandes, cofres en los rincones sin salida, barriles, pilares y una sala secreta detrás de una pared agrietada (rómpela para entrar). Revisa que siempre haya camino desde la entrada hasta la escalera y a cada cofre. Los guarda en `datos/mapas.json` y deja una imagen de cada uno en `mapas/`. En el juego, esos pisos reemplazan al piso al azar (la lista está en `PISOS`, al principio de `mapas.py`; solo pisos normales, no los de jefe, guardián con llave o reliquia). Al entrar, el letrero muestra el nombre del piso. `--semilla` da otra versión de los mismos pisos.

### 5. Pruebas automáticas

```
python3 herramientas/pruebas.py
python3 herramientas/pruebas.py --armar
```

Abre el juego en un navegador de mentira dentro de Node (sin pantalla) y revisa que: carga sin errores, una partida nueva corre, guarda en `destinoInd_v1`, una partida guardada con la versión anterior sigue sirviendo, los números de la planilla llegaron al juego, cada enemigo (también los nuevos) aparece y se dibuja, los seis espíritus usan ráfaga, técnica y cambio, cada piso de cada mazmorra tiene camino a la salida y cada jefe aparece en su guarida y pelea. Con `--armar` primero arma el juego. Termina con error si algo falla.

### Orden recomendado para un cambio

1. Cambia números en la planilla, o crea sprites o mapas nuevos.
2. `python3 build.py`
3. `python3 herramientas/simulador.py` para ver cómo quedó la dificultad.
4. `python3 herramientas/pruebas.py` antes de subir.

## Jugar desde GitHub

Si activas GitHub Pages en este repositorio (Settings > Pages, rama `main`, carpeta raíz), el juego queda en `https://marceloarriazax-stack.github.io/jojos/`.
