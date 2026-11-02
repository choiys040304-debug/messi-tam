from PIL import Image, ImageDraw, ImageFont
from pathlib import Path

base = Path('public')
base.mkdir(exist_ok=True)

for size in (32, 64):
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    draw.rounded_rectangle((0, 0, size - 1, size - 1), radius=max(6, size // 5), fill=(124, 58, 237, 255))
    shine = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    shine_draw = ImageDraw.Draw(shine)
    shine_draw.rounded_rectangle((0, 0, size - 1, size - 1), radius=max(6, size // 5), fill=(255, 255, 255, 30))
    img = Image.alpha_composite(img, shine)
    try:
        font = ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf', max(18, size - 8))
    except Exception:
        font = ImageFont.load_default()
    text = 'M'
    bbox = draw.textbbox((0, 0), text, font=font)
    w = bbox[2] - bbox[0]
    h = bbox[3] - bbox[1]
    x = (size - w) / 2
    y = (size - h) / 2 - size * 0.04
    draw.text((x, y), text, font=font, fill=(255, 255, 255, 255))
    img.save(base / f'favicon-{size}x{size}.png')

img = Image.new('RGBA', (64, 64), (0, 0, 0, 0))
draw = ImageDraw.Draw(img)
draw.rounded_rectangle((0, 0, 63, 63), radius=16, fill=(124, 58, 237, 255))
shine = Image.new('RGBA', (64, 64), (0, 0, 0, 0))
shine_draw = ImageDraw.Draw(shine)
shine_draw.rounded_rectangle((0, 0, 63, 63), radius=16, fill=(255, 255, 255, 28))
img = Image.alpha_composite(img, shine)
try:
    font = ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf', 38)
except Exception:
    font = ImageFont.load_default()
text = 'M'
bbox = draw.textbbox((0, 0), text, font=font)
w = bbox[2] - bbox[0]
h = bbox[3] - bbox[1]
x = (64 - w) / 2
y = (64 - h) / 2 - 2
draw.text((x, y), text, font=font, fill=(255, 255, 255, 255))
img.save(base / 'favicon.ico')
print('generated favicon.ico and png variants')
