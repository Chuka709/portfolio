"""
Хуваалцах (OG) зурагт TTF фонт: сайтын woff2-оос жингээр нь static хувилбар (Satori woff2, variable уншдаггүй).
Хэрэглээ (repo-гийн үндсээс): pip install fonttools brotli && python3 scripts/fonts/og-fonts.py
Гаралт: src/lib/og/fonts/*.ttf
"""
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
F="src/app/(frontend)/fonts/"
O="src/lib/og/fonts/"
def mk(src, wght, out):
    f=TTFont(F+src)
    if 'fvar' in f: f=instancer.instantiateVariableFont(f, {'wght': wght})
    f.flavor=None
    f.save(O+out)
    import os;print(out, os.path.getsize(O+out), [a.axisTag for a in TTFont(F+src)['fvar'].axes] if 'fvar' in TTFont(F+src) else '')
mk('playfair-var.woff2',600,'playfair-600.ttf')
mk('manrope-var.woff2',400,'manrope-400.ttf')
mk('manrope-var.woff2',600,'manrope-600.ttf')
