"""Export Faifa icon review candidates from the packaged reference and symbol."""
from math import hypot
from pathlib import Path
from shutil import copyfile

from PIL import Image

platform = Path(__file__).resolve().parents[1]
package = platform.parents[1]
badge_file = package / "references" / "faifa-mark-reference.png"
symbol_file = platform.parent / "logos" / "png" / "faifa-symbol-signature-1024-proposal.png"
badge = Image.open(badge_file).convert("RGB")
symbol = Image.open(symbol_file).convert("RGBA")
symbol = symbol.crop(symbol.getbbox())
forest = "#0A2E22"
center_x, center_y = ((length - 1) / 2 for length in symbol.size)
alpha = symbol.getchannel("A")
shape_radius = max(
    hypot(x - center_x, y - center_y)
    for y in range(alpha.height)
    for x in range(alpha.width)
    if alpha.getpixel((x, y)) > 0
)


def write_badge(filename: str, size: int) -> None:
    badge.resize((size, size), Image.Resampling.LANCZOS).save(
        platform / filename, optimize=True
    )


def resized_symbol(size: int, safe_ratio: float) -> Image.Image:
    scale = size * safe_ratio / shape_radius
    foreground = symbol.resize(
        tuple(round(length * scale) for length in symbol.size),
        Image.Resampling.LANCZOS,
    )
    layer = Image.new("RGBA", (size, size))
    origin = tuple((size - length) // 2 for length in foreground.size)
    layer.alpha_composite(foreground, origin)
    return layer


for size in (16, 32, 48):
    write_badge(f"web/faifa-favicon-{size}.png", size)
badge.resize((48, 48), Image.Resampling.LANCZOS).save(
    platform / "web" / "faifa-favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)]
)

write_badge("web/faifa-apple-touch-180.png", 180)
for size in (192, 512):
    write_badge(f"web/faifa-pwa-{size}.png", size)
    clean = Image.new("RGBA", (size, size), forest)
    clean.alpha_composite(resized_symbol(size, safe_ratio=.36))
    clean.convert("RGB").save(platform / f"web/faifa-pwa-maskable-{size}.png", optimize=True)

copyfile(badge_file, platform / "ios/faifa-ios-app-icon-1024.png")

android_size = 432
adaptive = resized_symbol(android_size, safe_ratio=.285)
adaptive.save(platform / "android/faifa-adaptive-foreground-432.png", optimize=True)
Image.new("RGB", (android_size, android_size), forest).save(
    platform / "android/faifa-adaptive-background-432.png", optimize=True
)
monochrome = Image.new("RGBA", adaptive.size, "white")
monochrome.putalpha(adaptive.getchannel("A"))
monochrome.save(platform / "android/faifa-adaptive-monochrome-432.png", optimize=True)
