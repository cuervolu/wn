## General

- Limita los cambios a la tarea pedida. Evita refactors ajenos y abstracciones especulativas.
- Revisa el código relacionado y sigue sus convenciones antes de introducir un patrón nuevo.
- No implementes funciones futuras ni dejes código a medias para ellas.

## Idioma, comentarios y documentación

- Los mensajes de error que ve el usuario van en chileno, con el mismo tono de los existentes. El chiste nunca debe ocultar qué falló.
- Usa los nombres del dominio que ya existen en el código, como `ModuloResuelto` o `aridad`. No traduzcas los que ya están en inglés.
- Explica invariantes, contratos y comportamientos poco obvios. No narres lo que el código ya dice ni la historia de su implementación.
- Documenta las APIs públicas cuando su contrato lo necesite, no para aumentar la cobertura.
- Evita las rayas largas y los comentarios con formato de etiqueta, como `Importante:`.

## Arquitectura

El código pasa por un pipeline lineal.

- `wn-diagnostics`: `SourceFile` y `WnDiagnostic`, compartidos por todas las fases.
- `wn-core`: lexer, parser y AST. Su biblioteca se importa como `wn`.
- `wn-vm`: compilador, bytecode, VM y funciones siempre disponibles, como `lorea`.
- `wn-stdlib`: módulos nativos que se cargan con `queri`, como `cadena` y `lista`.
- `wn-cli`: binario `wn`, con REPL, ejecución de archivos, inspección y actualización.
- `wn-wasm`: expone el intérprete al tour.

Respeta estos límites:

- `wn-core`, `wn-vm` y `wn-stdlib` no acceden al disco ni a la red. Deben funcionar igual en el CLI, en los tests y en WASM.
- La entrada y la salida se inyectan en la VM. Las funciones nativas las usan solo mediante `NativeContext`.
- La VM no sabe de dónde vienen los módulos: los pide a `ModuleResolver`. El CLI combina `StdlibResolver` y `FileResolver`, y WASM usa solo `StdlibResolver`.
- `wn-stdlib` depende de `wn-vm`, nunca al revés.

## Lenguaje y bytecode

- Todo token y nodo del AST lleva `Span`, sin excepciones.
- Prefiere un `match` exhaustivo a una cadena de `if let` al recorrer el AST, para que el compilador señale los casos que faltan.
- La sintaxis nueva recorre `token.rs`, el parser, el AST, el compilador y, si hace falta, `opcode.rs` y `vm.rs`. Actualiza también `ast_dot.rs`, `grammars/wn.tmLanguage.json` y la documentación.
- `RetornarNada` debe ser la última variante de `OpCode`, porque marca el límite para validar bytes. Agrega los opcodes nuevos antes.
- Los operandos tienen tamaño fijo. Si un índice puede superar su límite, emite un error de compilación en vez de truncarlo.
- El REPL compila cada línea por separado. Lo que deba cumplirse entre líneas, como que un `duro` no cambie, se verifica en la VM.

## Dependencias y errores

- Prefiere la biblioteca estándar y las dependencias del workspace. Agrega otras solo si resuelven un problema concreto.
- Las dependencias nuevas deben compilar con el `rust-version` de `Cargo.toml`. Las que usa `wn-wasm` también deben compilar a WASM.
- Usa `thiserror` para los errores de las bibliotecas y `WnDiagnostic` para mostrarlos al usuario.
- Ningún programa `.cl` debería provocar un panic. Reserva `unwrap()`, `expect()` y `panic!` para invariantes reales y tests.

## Rust inseguro

- Evita `unsafe` salvo que no haya una alternativa razonable, y mantenlo acotado.
- Todo bloque `unsafe` nuevo lleva un comentario `// SAFETY:` que explica por qué es correcto.

## Tests

- Prueba comportamiento observable, contratos, límites y regresiones. No agregues tests solo para aumentar la cobertura.
- Al corregir un bug, agrega un test que falle sin el arreglo.
- Nunca debilites una aserción para que un test pase.
- Los tests unitarios van en `mod tests`, dentro del mismo archivo. Los que solo usan la API pública van en `tests/`, dentro de su crate.
- Revisa cada snapshot modificado con `cargo insta review` y súbelo junto con el cambio. El CI no los actualiza.

## Herramientas y validación

`Taskfile.yml` es el punto de entrada. `task --list` muestra todas las tareas.

- Mientras trabajas, corre tests acotados: `cargo nextest run -p wn-vm <filtro>`.
- Al terminar un cambio en Rust, corre `task ci`, que revisa formato, Clippy y tests.
- Para probar un programa, usa `cargo run -p wn-cli -- archivo.cl`. Los subcomandos `chunk` y `ast` muestran el bytecode y el AST.
- Si cambias la VM, mide el rendimiento con `cargo bench -p wn-vm` antes y después.
- Corre solo las validaciones del área que cambiaste. El CI hace lo mismo.
- Informa las validaciones que fallen y distingue los problemas que ya existían de los nuevos.

## Documentación y tour

- Ambas apps usan pnpm y se despliegan en Cloudflare al llegar a `main`.
- Docs: `task docs:dev` para desarrollar, `task docs:check` y `task docs:lint` para validar.
- Tour: `task tour:dev:full` compila el WASM y levanta el servidor. `task tour:check` valida los tipos.
- Si una página `.mdx` usa un componente nuevo de Fumadocs, agrégalo a `optimizeDeps` en `docs/vite.config.ts`. De lo contrario, puede fallar en desarrollo.
- Los cambios en `grammars/` afectan el resaltado de las dos apps.

## Commits y releases

- Usa conventional commits, con el tipo en inglés y la descripción en español: `fix(parser): corregir precedencia del operador 'no'`.
- Usa nombres de rama en inglés, como `fix/const-capture`.
- `CHANGELOG.md` solo se modifica al preparar una release.
