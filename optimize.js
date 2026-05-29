import sharp from "sharp";
import fs from "fs";
import path from "path";

// Configuración de rutas
const inputDir = "./src_images"; // Acá ponés tus PNG originales de Figma
const outputDir = "./assets/img"; // Donde consume tu web

// Asegurarse de que el directorio de salida exista
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

// Configuración de categorías y tamaños
const imageConfigs = [
  { prefix: "hero-bg", widths: [1920, 1024] },
  { prefix: "portada", widths: [1200, 800, 400] },
  { prefix: "trailer", widths: [1200, 800] },
  { prefix: "arco", widths: [1200, 800, 400] },
  { prefix: "personaje", widths: [800, 400] },
  { prefix: "galeria", widths: [800, 400] },
];

// Opciones globales de formato (Calidades base)
const formatOptions = {
  avif: {
    quality: 65, // Suficiente para que no se note el efecto "acuarela" del AVIF
    effort: 6, // El procesador se toma su tiempo para optimizar al máximo
    // Eliminamos el chromaSubsampling para proteger los colores intensos
  },
  webp: {
    quality: 75, // Mantiene las líneas definidas
    effort: 6,
  },
  jpg: {
    quality: 80, // Un fallback sólido y respetable
    mozjpeg: true,
  },
};

const processImages = async () => {
  const files = fs
    .readdirSync(inputDir)
    .filter((file) => file.endsWith(".png"));

  for (const file of files) {
    const filePath = path.join(inputDir, file);
    const fileName = path.parse(file).name;

    // Buscar la configuración que coincida con el nombre del archivo
    const config = imageConfigs.find((c) => fileName.startsWith(c.prefix));

    if (!config) {
      console.log(
        `⚠️ Ignorando ${file}: No coincide con ningún prefijo configurado.`,
      );
      continue;
    }

    console.log(`\nProcesando: ${file}`);
    const image = sharp(filePath);

    for (const width of config.widths) {
      const resized = image.clone().resize({ width, withoutEnlargement: true });

      // Generar AVIF
      await resized
        .avif(formatOptions.avif)
        .toFile(path.join(outputDir, `${fileName}-${width}w.avif`));

      // Generar WebP
      await resized
        .webp(formatOptions.webp)
        .toFile(path.join(outputDir, `${fileName}-${width}w.webp`));

      // Generar JPG (Fallback)
      await resized
        .jpeg(formatOptions.jpg)
        .toFile(path.join(outputDir, `${fileName}-${width}w.jpg`));

      console.log(`  ✓ Creados archivos a ${width}w (AVIF, WebP, JPG)`);
    }
  }
  console.log("\n🚀 ¡Optimización terminada!");
};

processImages().catch((err) =>
  console.error("Error procesando imágenes:", err),
);
