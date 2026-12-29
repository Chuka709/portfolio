"""
Фонтыг Монгол кирилл + Латин үсгээр багасгаж (subset), woff2 болгоно.
Эх файл (OFL): github.com/google/fonts -> ofl/manrope/Manrope[wght].ttf,
ofl/playfair/Playfair[opsz,wdth,wght].ttf, ofl/playfair/Playfair-Italic[opsz,wdth,wght].ttf
Хэрэглээ: pip install fonttools brotli
  python3 scripts/fonts/subset.py <Manrope.ttf> manrope
  python3 scripts/fonts/subset.py <Playfair.ttf> playfair
  python3 scripts/fonts/subset.py <Playfair-Italic.ttf> playfair-italic
Гаралт: OUT_DIR (анхдагч src/app/(frontend)/fonts)
"""
import sys
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools import subset

src, out = sys.argv[1], sys.argv[2]
import os
SUB = os.environ.get("OUT_DIR", "src/app/(frontend)/fonts")
unicodes = list(range(0x20, 0x7F)) + list(range(0xA0, 0x100)) + list(range(0x400, 0x460)) + \
  [0x4AE, 0x4AF, 0x4E8, 0x4E9, 0x2013, 0x2014, 0x2018, 0x2019, 0x201C, 0x201D, 0x2026, 0x2022, 0x2116, 0x20AE, 0x2192, 0x2190]

def build(path, axes, name):
    f = TTFont(path)
    opts = subset.Options()
    opts.flavor = 'woff2'
    opts.layout_features = ['kern', 'liga', 'calt', 'locl', 'mark', 'mkmk', 'ccmp', 'case', 'tnum', 'lnum', 'pnum']
    opts.name_IDs = ['*']
    opts.notdef_outline = True
    opts.hinting = False
    opts.desubroutinize = True
    s = subset.Subsetter(options=opts)
    s.populate(unicodes=unicodes)
    s.subset(f)
    f = instancer.instantiateVariableFont(f, axes)
    f.flavor = 'woff2'
    f.save(f"{SUB}/{name}")
    import os; print(name, os.path.getsize(f"{SUB}/{name}"))

if out == 'manrope':
    build(src, {'wght': (400, 600)}, 'manrope-var.woff2')
elif out == 'playfair':
    build(src, {'opsz': 72, 'wdth': 100, 'wght': (500, 600)}, 'playfair-var.woff2')
elif out == 'playfair-italic':
    build(src, {'opsz': 72, 'wdth': 100, 'wght': 500}, 'playfair-italic-500.woff2')
