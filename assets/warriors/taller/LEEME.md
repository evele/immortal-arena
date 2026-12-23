# Taller de guerreros

Genera variantes de cada guerrero en la placa local, gratis y sin mandar nada afuera.
Vos elegís una y esa sirve de base para el nivel siguiente.

## Antes de generar: bajar el consumo de la placa

La RX 480 pasa de 46 a 85 °C en menos de 2 segundos de trabajo (medido el 23/12/2026; límite: 94 °C).
Hasta revisarle la pasta térmica y el disipador, conviene limitarla a 70 W. Se pierde al reiniciar,
así que hay que repetirlo cada vez que prendés la PC:

    echo 70000000 | sudo tee /sys/class/drm/card*/device/hwmon/hwmon*/power1_cap

Para volver al valor normal (130 W), lo mismo con `130000000`.

Medido a 70 W con una imagen: 72 °C de promedio, 76 °C de pico y 150 segundos.
Sin el límite eran unos 100 segundos, pero a 85-88 °C.

## Arrancar

Desde la raíz del repo:

    bun assets/warriors/taller/taller.ts

Abrí http://127.0.0.1:4400. Se apaga con Ctrl+C. Si dice que el puerto está ocupado, ya está abierto.

## Usar

1. Elegí el escalón (2 a 8). Cada guerrero necesita que el anterior de su raza ya esté elegido.
2. Si querés, escribí un ajuste corto o editá el pedido completo (en inglés).
3. **Generar tanda**: hasta 6 imágenes de ese guerrero (a 70 W entran unas 4 en los 12 minutos). **Parar** la corta.
4. **Elegir** la recorta, la suma a la galería y la deja como base del nivel siguiente.
   **Descartar** la saca de la vista, pero no la borra.
5. Mirá el resultado en `assets/warriors/index.html`.

## Protecciones

- Corta a los 12 minutos.
- Corta si la placa llega a 85 °C.
- Entre imágenes, espera si está a más de 75 °C.

Los valores están al principio de `taller.ts`. No subas los 85 °C para que "ande": primero arreglá la temperatura.

## Cómo pedir las imágenes

- Un cambio por vez y pocos objetos. Con pedidos largos el modelo se marea.
- Decirle qué mantener (cara, cuerpo, ropa) y qué cambiar.
- Evitar palabras que lleven a ropa moderna: "camisa" salió con botones y bolsillo.
- "Nariz roja" salió como nariz de payaso.
- Para un salto grande, como de esclavo a armadura completa, quizás convenga ir en dos pasos.

## Dónde está cada cosa

- `fichas.ts`: la idea y el pedido de cada uno de los 35 guerreros.
- `recorte.js`: el recorte del fondo. Puede dejar algún resto gris entre brazos y ropa.
- `../elegidos/`: las elegidas. El `.png` es la base del nivel siguiente; el `.webp`, el recorte de la galería.
- `~/ia-imagenes/taller/`: todas las variantes, con su semilla y el texto usado. Fuera del repo.
- `~/ia-imagenes/modelos/` y `programa/`: unos 7 GB. Fuera del repo.

## Si hay que instalarlo de nuevo

En `~/ia-imagenes/modelos/`, con estos nombres:

| Archivo | Origen en huggingface.co |
|---|---|
| `klein.gguf` | `leejet/FLUX.2-klein-4B-GGUF`, `flux-2-klein-4b-Q8_0.gguf` |
| `qwen.gguf` | `unsloth/Qwen3-4B-GGUF`, `Qwen3-4B-Q4_K_M.gguf` |
| `vae.safetensors` | `Comfy-Org/flux2-klein-4B`, `split_files/vae/flux2-vae.safetensors` |

En `~/ia-imagenes/programa/sd/`, el zip de Linux con Vulkan de
[stable-diffusion.cpp](https://github.com/leejet/stable-diffusion.cpp/releases), versión `master-1288-addada6`.
Después: `chmod +x ~/ia-imagenes/programa/sd/sd-cli`.
