"""앱 아이콘 세 파일에 양 넣기: apple-icon.png(180), icon.svg(탭), favicon.ico(16·32·48)."""
import json, os, re, sys
from flat import *
HERE = os.getcwd()
def inner(svg): return re.sub(r"^<svg[^>]*>|</svg>$", "", svg)
# 탭 아이콘: 100 단위 정사각형, 모서리 23. 양은 폭의 84%, 눈·귀가 가장 큰 판.
k = 84 / 244.0
icon_svg = ('<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 100 100">\n'
            '  <rect width="100" height="100" rx="23" fill="#0A0A0A"/>\n'
            '  <g transform="translate(50 50) scale(%s)">%s</g>\n</svg>\n') % (f2(round(k, 4)), inner(sheep(p=TINY, pad=0)))
open("icon.svg", "w").write(icon_svg)
page = '<meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><body style="margin:0;background:#0A0A0A"><div style="width:%dpx;height:%dpx;display:flex;align-items:center;justify-content:center">%s</div>'
open("apple.html", "w").write(page % (180, 180, sheep(size=180 * 0.76, p=SMALL, pad=0)))
open("fav.html", "w").write(page % (256, 256, sheep(size=256 * 0.84, p=TINY, pad=0)))
json.dump([dict(out="sheep/apple.png", url="file://" + HERE + "/apple.html", w=180, h=180, scale=1, wait=300),
           dict(out="sheep/fav.png", url="file://" + HERE + "/fav.html", w=256, h=256, scale=1, wait=300)], open("icons.json", "w"))
print(len(icon_svg), "bytes icon.svg")
