# Destino Indomable

RPG de acción en pixel art que se juega en el navegador, con controles táctiles o teclado.

Rocco Valente lleva dentro un espíritu de combate que aparece detrás de él y lanza ráfagas de puñetazos. Cada jefe de caverna que vences despierta un espíritu nuevo y más fuerte (seis en total), que sube de nivel, reparte puntos en velocidad, ataque, rango y crítico, y despierta tres veces (Nv 8, 16 y 24) por el camino que elijas.

**Zombis y el Conde Morvane.** Los enemigos son zombis variados por zona (reptantes, corredores, perros, musgosos, lanzahuesos, acorazados, mineros, de ceniza, de las nieves, geodas) y bichos del Conde (murciélagos de sangre, cuervos podridos, ánimas heladas). El Conde Morvane, un vampiro, apagó la Llama del Alba y mordió a los cinco guardianes: ahora son sus lugartenientes (Glotón el Hinchado, la Viuda de las Raíces, Sir Osario, el Verdugo de Magma y Nivaria, la Dragona sin Muerte), y él es el jefe final. Los dibujos salen de `herramientas/zombis.py` (escribe `sprites/zombis.json`); los nombres, la historia y los diálogos están en `src/zombis.js`. Los ids y los números de los enemigos no cambiaron, así que las partidas y la planilla siguen sirviendo (la planilla cambia sola los nombres viejos por los nuevos).

**Vestuario, poses y grito.** En Menú, Vestuario se compran (en cualquier pueblo) atuendos, peinados y tintes de diseño propio: abrigos largos o cortos con rayas, lunares o zigzag, 8 peinados y 7 tintes. Se ven en el dibujo de Rocco y se guardan en la partida. Rocco tiene 5 poses que cambian solas mientras posa y una pose de victoria al vencer a un jefe. Durante la Ráfaga cada espíritu grita su palabra en ritmo (texto grande y voz sintetizada); se apaga en Ajustes. Código en `src/atuendos.js` y `src/hero.js`.

**Vecinos rescatados y tablón.** En un piso de cada caverna hay un vecino atrapado en una jaula, rodeado de zombis: si los sacas y lo liberas, se muda a un pueblo y abre un servicio (Pina regala pociones, Lina tés y un elixir, Fausto regala dos atuendos únicos y descuentos en el Vestuario, Oriana entrena a tu espíritu, Teo vende una rareza distinta cada día). En Menú, Tablón hay tres retos nuevos cada día (según la fecha del teléfono) que dan oro y, el tercero, una pieza de Vestuario; se cobran en cualquier pueblo. Código en `src/vecinos.js`.

Rocco no usa armas: pelea con dos estilos que le enseñan dos maestros de Alba. El **Maestro Tadeo** enseña el **Aliento del Alba** (puños que se hacen más fuertes, rápidos y resistentes mientras más llena está la barra de aliento) y **Valka la Lanzadora** enseña la **Órbita de Acero** (una esfera que atraviesa a los enemigos y vuelve a la mano). Cada estilo tiene su propio árbol de 85 formas. Con el Aliento, Rocco pega puñetazos con el puño dibujado, y al golpear todo su cuerpo y el puño se envuelven en un aura de llamas translúcidas y animadas, de un color que fusiona los elementos del Aliento según su fuerza (dorada si no tiene ninguno). Mientras el espíritu ataca, Rocco señala con el índice hacia donde ataca.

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

## Balance (29 de diciembre de 2026)

Revisión hecha midiendo en el juego real cuánto daño por segundo le hace Rocco a cada jefe con distintas formas de subir los árboles, y con el simulador puesto al día con el árbol nuevo.

- **Tope de materiales:** cada estilo admite en total 15, 30, 50 o 75 puntos de material según su forma (elementos y piedras de afilar). Antes no había tope y el oro se convertía en daño sin límite. Las partidas viejas conservan lo que ya fundieron.
- **Despertares del espíritu:** ahora en Nv 8, 16 y 24 (antes 10, 25 y 35), con daño ×1,3, ×1,6 y ×1,95. Los atributos que pide el tercer despertar bajaron para que alcancen a esos niveles.
- **Crítico:** cada punto da 0,25% de daño crítico (antes 0,4%) y el bono del camino bajó de 30% a 25%, en estilos y espíritus.
- **Tablón:** los retos dan la mitad de oro (60, 100 y 140, más 20 por fragmento).
- **Vida de los jefes:** Glotón 1950, la Viuda 3630, Osario 12500, Verdugo 18500, Nivaria 38000 y el Conde Morvane 45000 (en la planilla). Con el simulador, contando las lecciones de los rivales, el jugador promedio gana entre 80 y 86% contra cada uno.
- **Simulador:** `PERFILES` usa la forma del estilo, sus puntos y los del espíritu, y el nivel real del espíritu más nuevo. La calibración promedia 4 peleas del jugador automático.

## Rivales, capítulos y música (29 de diciembre de 2026)

- **Rivales con espíritu** (`src/rivales.js`): en cada zona aparece otro usuario de espíritu cuando llegas a su nivel (Tito Ventarrón y su Remolino Cobalto, Marisol Espinela y su Dama del Musgo, Bruno Martillo y su Yunque Andante, Ximena Fragua y su Salamandra Granate, Elio Escarcha y su Reloj de Hielo). Le hablas y aceptas el duelo. Si lo vences, se muda a un pueblo como aliado y te enseña una lección permanente: caminar 6% más rápido, recuperar 1 PV por segundo, +6 de defensa, +10% de daño del espíritu y +6% de daño de tus golpes. Menú, Bestiario, muestra quiénes faltan.
- **Capítulos** (`src/capitulos.js`): la historia tiene 6 capítulos, uno por lugarteniente y el último para el Conde Morvane. Cada uno abre con una portada (número, título, villano dibujado en grande y una frase) que sale al empezar y después de vencer a cada jefe. Desde el Bestiario se pueden volver a ver.
- **Música compuesta** (`src/musica.js`): un tema escrito a mano por espíritu, que suena en las cavernas según el espíritu que va al frente (se apaga en Ajustes), un tema de duelo para los rivales y un tema épico para el Conde Morvane, con segunda voz y acordes de órgano, que se acelera en su última fase.

## Historia y entorno con más drama (29 de diciembre de 2026)

- **Historia** (`src/historia.js`): hace cien años Aurelio Valente, el bisabuelo de Rocco, fue el primer usuario de espíritu del valle y encerró al Conde Morvane bajo el Santuario partiendo su alma en dos. Morvane apagó la Llama porque quiere la sangre de los Valente. Cada lugarteniente liberado revela una parte (el escudero de Aurelio, los grilletes de sangre, el secreto de Eco Pálido), y el final tiene su propia revelación. Rehechos la introducción, los textos de los pueblos, las portadas de capítulo, los diálogos de jefes y rivales y el final.
- **En plena pelea**: Rocco piensa en voz alta al 66% y al 33% de la vida del jefe, el jefe grita al entrar en furia y flotan letras de sonido propias de cada jefe (GLUP, KRRR, CLANK, FSSSH, GRRR, DOM...), más rápido en las fases finales y también en las escenas antes de pelear.
- **Entorno** (`src/entorno.js`): cada zona tiene una paleta audaz de dos colores que tiñe la pantalla, el suelo se pinta más saturado y con más contraste, de día cruzan rayos de luz, y cada zona tiene detalles de ambiente (pétalos de colores, esporas brillantes, rombos dorados, chispas rojas, destellos de hielo). En modo ahorro casi todo se apaga.


## Cámara épica, fusión y cartas (src/epico.js)

- **Cámara épica:** al rematar a un jefe, jefe secreto o rival, la cámara se acerca a Rocco, el tiempo va lento un segundo y medio y entra un recuadro con su cara y una frase de remate. En modo ahorro solo hay una pausa corta.
- **Fusión:** la barra del botón Fusión (tecla V) se llena golpeando y recibiendo golpes. Llena, Rocco se fusiona con el espíritu al frente durante 7 segundos: +30% de daño suyo y del espíritu, 25% menos daño recibido y 15% más velocidad. Cada espíritu tiene su forma con colores propios (Alba Pálida, Ciclón Carmesí, Zarza Esmeralda, Corona de Bronce, Volcán Desatado, Segundo Eterno).
- **Cartas:** los zombis sueltan su carta a veces (3,5%, los de élite 30%); jefes, jefes secretos y rivales siempre. Menú > Cartas muestra el álbum. Colecciones: zombis de cada zona (+10 PV, +4 defensa, +4% daño, +6% daño del espíritu, +15 PV), lugartenientes y el Conde (+8% experiencia), rivales (+3% crítico), guardianes secretos (+4% daño y +3 defensa). Se guardan en `cartas` de destinoInd_v1.
- **Balance:** el simulador modela la fusión (FUSION) y las colecciones (CARTAS, una por zona ya recorrida en cada perfil). Los jefes subieron 10% de vida y 5 a 10% de ataque; el jugador promedio gana 82 a 84%.

## Cadena de golpes del Aliento y enlace con el espíritu (src/combos.js)

- Diseño propio que Marcelo aprobó en una vista previa (vista-previa/aliento.html). Con el Aliento, cuatro toques seguidos: jab con la izquierda (×0,8 y 30% más rápido), directo pesado con la derecha (×1,15, empuja más), codazo giratorio (×1, aturde 0,5 s a los zombis) y remate: Rocco se planta y señala, el espíritu suelta 6 puños rápidos (×0,35 cada uno) durante 0,6 s y Rocco cierra con un gancho (×1,55; la habilidad Remate sigue sumando). Sin espíritu, el cuarto golpe es el gancho directo. La Órbita tiene su propia cadena.
- Justo después del gancho (0,9 s), la Ráfaga o la Técnica se enlazan: el espíritu pega 25% más durante 3 s y sale en grande el nombre del combo propio de cada espíritu (Cadena Pálida, Tormenta de Puños, Látigo de Zarzas, Decreto de Bronce, Erupción en Cadena, Segundo Infinito).
- Cada golpe de Rocco o del espíritu suma a la cadena; el contador sale a la derecha desde 3 golpes, con rangos en 5, 8, 12 y 20. Se corta tras 1,6 s sin pegar.
- Simulador: CADENA_M, REMATE y ENLACE. Con la cadena nueva los primeros jefes quedaban más difíciles (72-78%), así que Glotón bajó a 2060 de vida, la Viuda a 3920 y Osario a 13650; el promedio gana 81 a 85%.

## Animaciones con más movimiento (src/animacion.js)

- Zombis: respiran, dan saltitos torpes (sin inclinarse, a pedido de Marcelo) y se estiran al cargar un ataque. Al morir salen despedidos girando, se aplastan y se deshacen en almas que suben.
- Jefes: respiración más rápida en cada fase y estirón antes de atacar. Gente del pueblo: respira. Nadie se inclina al moverse (se veía como distorsión).
- Rocco: respira quieto, rebota al correr (sin inclinarse: Marcelo lo veía como distorsión), se estira hacia el puño al golpear (más en el gancho), deja una estela de siluetas al rodar, en el gancho y fusionado, y se aplasta un poco al terminar de rodar.
- Espíritu: vaivén al flotar (sin inclinación); en la Ráfaga deja dos copias que vibran.
- Números de daño: salen grandes, se achican y se desvían un poco.
- Todo es solo dibujo (no cambia el balance) y se apaga en modo ahorro.

## Puño Ascendente (src/combos.js)

- Atacar mientras Rocco rueda, o hasta 0,35 s después, hace el Puño Ascendente: salta desde el suelo con un gancho hacia arriba (×2,1, alcance 26), lanza a los zombis por el aire con 0,7 s de aturdimiento y abre la ventana de enlace con el espíritu, como el gancho de la cadena. Funciona con los dos estilos.
- Balance: rodar + Puño Ascendente da cerca de 2,2 a 2,5 de daño por segundo (en unidades de golpe), menos que los puñetazos seguidos (~3,8), así que sirve para entrar, aturdir y enlazar, no para pegar más. El simulador no cambia.

## Cadena de la Órbita (src/combos.js)

Diseño propio que Marcelo aprobó en una vista previa aparte (vista-previa/orbita.html). Cuatro lanzamientos seguidos; la cadena sigue si vuelves a lanzar hasta 1 s después de que vuelve la esfera. El lanzamiento cargado (giro) no cambia.

1. Lanzamiento con efecto: la esfera sale en curva y pega de lado (×1).
2. Rebote: al pegarle a un zombi salta al más cercano que no haya tocado, hasta 2 saltos (×0,8 cada salto).
3. Remolino: se queda girando en el suelo 1 s, arrastra a los zombis a 44 px (no a jefes) y pega cada 0,2 s (×0,3).
4. Remate doble: dos esferas en V que se juntan al final de la ida y explotan (×0,65 cada una, explosión ×0,8 en 30 px).

Balance: contra un solo enemigo la cadena completa da cerca de 2,3 de daño por segundo en unidades de golpe (antes ~2,25), porque el remolino tarda más; donde gana es contra grupos. Sigue por debajo del Aliento (~3,8). El simulador de jefes usa el Aliento, así que no cambia.

## El mundo del Eclipse: cinco países (src/mundo.js)
El terreno caminable es el mismo de antes (las partidas guardadas siguen sirviendo), pero cada región se pinta con su país:
- **Inglaterra:** páramos con niebla y llovizna, brezo, lápidas y casas de entramado. Pueblo: Wexmoor. Aldea: Cementerio de Hollowmere. Caverna: Catacumbas de Saint Hollow.
- **Japón:** bosque de bambú, cerezos y faroles de piedra, casas de techo curvo. Pueblo: Hanagiri. Aldea: Santuario Kagerō (con torii). Caverna: Cueva de los Mil Faroles.
- **Italia:** ruinas de mármol, pinos y cipreses, casas de colores con persianas verdes. Pueblo: Porto Veraldi. Aldea: Excavación del Anfiteatro. Caverna: Cisternas del Emperador.
- **Egipto:** desierto con palmeras, arena que vuela y arena hirviente, casas de adobe. Pueblo: Khemaru. Aldea: Oasis de Sefet. Caverna: Pirámide del Rey sin Rostro.
- **Estados Unidos:** sierra nevada y pueblo minero de madera. Pueblo: Silver Creek. Aldea: Estación Halloway (con locomotora). Caverna: Mina de Plata Maldita.
- **La Ciudadela del Eclipse:** ceniza negra, obsidiana y un sol negro en el cielo.

Las aldeas se ubican solas al armar el mundo (`ALDEAS` en src/mundo.js): lejos de pueblos, mazmorras, sellos y cofres, con un camino al pueblo del país. Ahí no aparecen enemigos y una persona de cada aldea te deja descansar.

Historia nueva: Leandro Valente, el padre de Rocco, desapareció en Egipto hace diez años. La Orden del Eclipse caza a los portadores de espíritu y su líder, Nadir, el Sol Negro, quiere apagar el sol. Los jefes son los Heraldos de la Orden; el Embalsamador revela que el Sol Negro lleva el cuerpo del padre de Rocco.

Los enemigos (los Eclipsados) y los jefes tienen dibujos nuevos: `python3 herramientas/mundo_sprites.py` los dibuja en `sprites/mundo/` y escribe `sprites/mundo.json`, que build.py mete en el juego. Los nombres nuevos también quedan en la planilla. Los ids no cambiaron, así que el balance es el mismo.

## Esferas y fusiones (src/esferas.js)

Bram el tornero de esferas, en Wexmoor, vende tres esferas para la Órbita de Acero: **Brasa** (fuego 25, pega 15% más fuerte), **Escarcha** (hielo 25, más grande y gira más) y **Tormenta** (rayo 15 y viento 15, más rápida). En Menú, Estilos se fusionan dos esferas: la que mejoras se queda con lo más alto de las dos más la mitad de lo más bajo (nivel y cada elemento), hasta los topes de su forma. Si las dos son distintas, nace una esfera nueva con su propio dibujo y poder:

- **Bola de Hierro + Brasa = Esfera Fragua:** hierro con brasas, pega 25% más fuerte y explota en llamas al final del vuelo.
- **Bola de Hierro + Escarcha = Esfera Glaciar:** más grande, gira más y congela un instante a quien toca.
- **Bola de Hierro + Tormenta = Esfera Imán:** arrastra a los enemigos hacia su camino.
- **Brasa + Escarcha = Esfera Vapor:** mitad roja y mitad azul; cada golpe suelta vapor que vuelve a pegar.
- **Brasa + Tormenta = Esfera Fulgor:** cada golpe salta como rayo a dos enemigos cercanos.
- **Escarcha + Tormenta = Esfera Ventisca:** rebota a otro enemigo, deja lentos a los que toca y se lanza más seguido.
- **Dos esferas fusionadas distintas = Esfera Corona Solar:** un eclipse de oro que arrastra, explota y salta como rayo.

Una esfera fusionada con una básica sigue siendo la fusionada. Estilos en su forma final y espíritus llegan a nivel 400.
