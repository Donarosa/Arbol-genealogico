#!/usr/bin/env python3
"""
Restauración local y NO GENERATIVA de fotografías familiares antiguas.
Aprendizaje de Lee Robinson ("Using AI for family genealogy"):
  - Recupera contraste, corrige dominantes de color (amarilleo/sepia lavado)
    y mejora la nitidez de forma 100% determinística y local.
  - NO usa IA generativa para no alterar rasgos faciales reales.

Uso:
  python3 scripts/restore-photo.py entrada.jpg salida.jpg
"""

import sys
from pathlib import Path


def restore_with_pil(src: Path, dst: Path) -> None:
    from PIL import Image, ImageEnhance, ImageFilter, ImageOps

    img = Image.open(src).convert("RGB")

    # 1. Autocontraste suave por canal para corregir dominantes de color / lavado
    img = ImageOps.autocontrast(img, cutoff=1)

    # 2. Ajuste moderado de contraste y nitidez sin artefactos
    img = ImageEnhance.Contrast(img).enhance(1.12)
    img = img.filter(ImageFilter.UnsharpMask(radius=1.2, percent=95, threshold=3))

    dst.parent.mkdir(parents=True, exist_ok=True)
    img.save(dst, quality=94)
    print(f"✅ Foto restaurada (determinística, sin IA generativa): {dst}")


def main() -> None:
    if len(sys.argv) < 3:
        print("Uso: python3 scripts/restore-photo.py <entrada> <salida>")
        sys.exit(1)

    src = Path(sys.argv[1])
    dst = Path(sys.argv[2])

    if not src.exists():
        print(f"❌ No se encontró el archivo de entrada: {src}")
        sys.exit(1)

    try:
        restore_with_pil(src, dst)
    except ImportError:
        print("⚠️ Falta Pillow. Instalalo localmente con: pip3 install pillow")
        sys.exit(1)


if __name__ == "__main__":
    main()
