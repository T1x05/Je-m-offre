"use client";

/** Convertit et redimensionne une image locale pour préserver le quota du localStorage. */
export async function readImageFile(file: File, maxDimension = 1400): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("Choisissez un fichier image (JPG, PNG, WebP ou SVG). ");
  if (file.size > 12 * 1024 * 1024) throw new Error("Cette image dépasse 12 Mo. Choisissez un fichier plus léger.");

  const objectUrl = URL.createObjectURL(file);
  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () => reject(new Error("Impossible de lire cette image."));
      element.src = objectUrl;
    });
    const scale = Math.min(1, maxDimension / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Votre navigateur ne permet pas d’optimiser cette image.");
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/webp", 0.84);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
