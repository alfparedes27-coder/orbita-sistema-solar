# Órbita: cómo trabajan varios chats a la vez

Alfredo les habla a 4 o 5 chats al mismo tiempo y todos construyen y publican. No le pidas que pause, que espere ni que elija un solo chat: el orden lo ponen los chats entre ellos, con el turno.

0. **Antes de construir, aparta el tema** (un tema por comando, con su número si lo tiene):

   ```
   python3 tools/turno.py apartar "180 hangar de cohetes"
   ```

   Si otro chat ya está con eso, te lo dice: pasa al tema siguiente y cuéntaselo a Alfredo en una línea. También muestra lo parecido que ya está publicado. (El 23 dic 2026 dos chats hicieron el mismo hangar porque esto no existía.)
1. **Construye tu página sin turno.** Tu carpeta es tuya: trabaja todo lo que necesites en paralelo.
2. **Pide el turno solo al final**, cuando ya probaste lo tuyo y te falta anotarlo en lo que comparten todos (`index.html`, `simulaciones/index.html`, `README.md`, `tools/catalogo-curado.json`, `datos/`, los motores de `simulaciones/comun`, `cometas`, `sitio` y `comun-mas`) y publicar:

   ```
   python3 tools/turno.py pedir "tema"     # si otro está publicando, espera solo; luego trae lo último
   # anotar en las listas, git add y git commit con la firma de tu sesión
   python3 tools/turno.py publicar         # junta, rehace el catálogo, revisa, publica en main y suelta el turno
   ```

3. Si sale «Sigue ocupado», corre el mismo comando otra vez. No le preguntes a Alfredo: esperar no gasta nada.
4. Tenlo poco tiempo: uno o dos minutos. Vence a los 10, por si un chat se corta.
5. Las notas del proyecto que usan todos (LEER-PRIMERO, Estado-del-proyecto) también se escriben con el turno: `publicar --seguir`, leer la nota, escribirla y `soltar`. Se reescriben enteras y, sin turno, un chat borra lo del otro.
6. Los motores compartidos se pueden ampliar. Si cambias algo que ya hacían, prueba todas las páginas que los usan.
7. `pedir` muestra lo que publicaron los demás. Si ya hicieron tu tema, no lo repitas.

## Mundo natural y mundo ficción (31 dic 2026)

Alfredo no quiere que la ciencia real se mezcle con la ficción. Todo lo de ciencia ficción va en `ficcion/` y solo se llega por la puerta «Mundo ficción» (`ficcion/comun.js` es su motor). No enlazarlo desde páginas del mundo natural, ni meterlo en la galería, el buscador (`tools/generar-catalogo.py` lo excluye) ni `datos/historia.json`. Cada cosa lleva su etiqueta: Real, Posible, Especulativo o Licencia.
