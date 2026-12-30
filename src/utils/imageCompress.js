/**
 * Зургийг багасгаж WebP (дэмжихгүй бол JPEG) болгоод base64 data URL буцаана.
 * Эхлээд чанарыг, хүрэлцэхгүй бол хэмжээг нь буулгаж maxBytes-д заавал багтаана:
 * Firestore-ийн нэг баримт 1 MiB-аас хэтэрч болохгүй.
 */
export async function compressImageToBase64(
  file,
  { maxWidth = 1200, maxHeight = 1200, quality = 0.8, maxBytes = 350000 } = {}
) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode().catch(() => {
      throw new Error("Энэ зургийг нээж чадсангүй. JPG эсвэл PNG зураг сонгоно уу.");
    });

    let scale = Math.min(1, maxWidth / img.naturalWidth, maxHeight / img.naturalHeight);
    const canvas = document.createElement("canvas");
    for (;;) {
      canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      for (let q = quality; q > 0.45; q -= 0.1) {
        let out = canvas.toDataURL("image/webp", q);
        if (!out.startsWith("data:image/webp")) out = canvas.toDataURL("image/jpeg", q);
        if (out.length <= maxBytes || canvas.width < 200) return out;
      }
      scale *= 0.85;
    }
  } finally {
    URL.revokeObjectURL(url);
  }
}
