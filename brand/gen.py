#!/usr/bin/env python3
"""Логотипы RUUSA и подразделений: SVG-мастер + PNG 512 для аватаров каналов и ботов."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

INK="#1d1917"; PAPER="#f7f2ea"; CARD="#fffdf9"; ACCENT="#6f1b34"; GOLD="#ab8a52"; GREEN="#2f3e36"
SERIF="/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
SANS="/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
SANSB="/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
OUT=Path(__file__).resolve().parent

BRANCHES=[
    ("ruusa",           "RUUSA",            INK,    "spark"),
    ("ruusa-beautyvibe","RUUSA beautyvibe", ACCENT, "spark"),
    ("ruusa-logistics", "RUUSA logistics",  "#23303a", "route"),
    ("ruusa-parcels",   "RUUSA parcels",    GOLD,   "box"),
    ("ruusa-archive",   "RUUSA archive",    GREEN,  "stack"),
]

def glyph(d, kind, cx, cy, s, color):
    w=max(4,int(s*0.075))
    if kind=="spark":
        d.line([(cx,cy-s),(cx,cy+s)],fill=color,width=w)
        d.line([(cx-s,cy),(cx+s,cy)],fill=color,width=w)
        r=s*0.42
        d.line([(cx-r*0.7,cy-r*0.7),(cx+r*0.7,cy+r*0.7)],fill=color,width=max(2,w//2))
        d.line([(cx-r*0.7,cy+r*0.7),(cx+r*0.7,cy-r*0.7)],fill=color,width=max(2,w//2))
    elif kind=="route":
        d.line([(cx-s,cy+s*0.6),(cx-s*0.2,cy-s*0.6),(cx+s*0.2,cy+s*0.6),(cx+s,cy-s*0.6)],fill=color,width=w,joint="curve")
    elif kind=="box":
        d.rectangle([cx-s,cy-s*0.7,cx+s,cy+s*0.7],outline=color,width=w)
        d.line([(cx-s,cy-s*0.2),(cx+s,cy-s*0.2)],fill=color,width=w)
        d.line([(cx-s*0.25,cy-s*0.7),(cx-s*0.25,cy-s*0.2)],fill=color,width=w)
    else:
        for i,off in enumerate((-0.55,0,0.55)):
            y=cy+off*s
            d.line([(cx-s,y),(cx+s,y)],fill=color,width=w)

def avatar(slug, accent, glyph_kind, size=512):
    S=size; img=Image.new("RGB",(S,S),PAPER); d=ImageDraw.Draw(img)
    pad=int(S*0.06); d.rounded_rectangle([pad,pad,S-pad,S-pad],radius=int(S*0.22),fill=accent)
    # монограмма R
    f=ImageFont.truetype(SERIF,int(S*0.44))
    bb=d.textbbox((0,0),"R",font=f); w=bb[2]-bb[0]
    d.text(((S-w)/2-bb[0], S*0.24-bb[1]),"R",font=f,fill=CARD)
    # глиф направления — отдельной строкой под монограммой
    glyph(d,glyph_kind,S/2,S*0.775,S*0.095,CARD if accent!=GOLD else INK)
    img.save(OUT/"png"/f"{slug}-avatar-{size}.png",optimize=True)

def wordmark(slug, label, accent, glyph_kind, w=1200, h=400):
    img=Image.new("RGBA",(w,h),(0,0,0,0)); d=ImageDraw.Draw(img)
    m=int(h*0.34); d.rounded_rectangle([m,m,m+int(h*0.32),h-m],radius=int(h*0.09),fill=accent)
    f=ImageFont.truetype(SERIF,int(h*0.20)); bb=d.textbbox((0,0),"R",font=f)
    d.text((m+(h*0.32-(bb[2]-bb[0]))/2-bb[0], m+(h-2*m-(bb[3]-bb[1]))/2-bb[1]),"R",font=f,fill=CARD)
    x=m+int(h*0.32)+int(h*0.10)
    f1=ImageFont.truetype(SANSB,int(h*0.20)); d.text((x,int(h*0.28)),"RUUSA",font=f1,fill=INK)
    f2=ImageFont.truetype(SANS,int(h*0.135)); sub=label.replace("RUUSA ","")
    if sub!="RUUSA": d.text((x+2,int(h*0.55)),sub,font=f2,fill=accent)
    img.save(OUT/"png"/f"{slug}-wordmark.png",optimize=True)

def svg(slug,label,accent,glyph_kind):
    sub="" if label=="RUUSA" else label.replace("RUUSA ","")
    sub_svg=(f'<text x="300" y="212" font-family="DejaVu Sans, Arial" font-size="54" fill="{accent}">{sub}</text>' if sub else "")
    g={"spark":f'<path d="M300 300 v40 M280 320 h40" stroke="{CARD}" stroke-width="8"/>',
       "route":f'<path d="M280 330 l13-20 13 20 13-20" fill="none" stroke="{CARD}" stroke-width="7"/>',
       "box":f'<rect x="286" y="304" width="28" height="24" fill="none" stroke="{CARD}" stroke-width="7"/><path d="M286 314 h28" stroke="{CARD}" stroke-width="6"/>',
       "stack":f'<path d="M284 306 h32 M284 318 h32 M284 330 h32" stroke="{CARD}" stroke-width="7"/>'}[glyph_kind]
    (OUT/"svg"/f"{slug}.svg").write_text(f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 400" role="img" aria-label="{label}">
<rect width="1200" height="400" fill="none"/>
<rect x="120" y="120" width="140" height="160" rx="30" fill="{accent}"/>
<text x="190" y="232" text-anchor="middle" font-family="DejaVu Serif, Georgia, serif" font-size="104" fill="{CARD}">R</text>
<text x="300" y="190" font-family="DejaVu Sans, Arial" font-size="72" font-weight="700" fill="{INK}">RUUSA</text>
{sub_svg}
</svg>''',encoding="utf-8")
    (OUT/"svg"/f"{slug}-avatar.svg").write_text(f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" role="img" aria-label="{label}">
<rect width="512" height="512" fill="{PAPER}"/>
<rect x="30" y="30" width="452" height="452" rx="112" fill="{accent}"/>
<text x="256" y="300" text-anchor="middle" font-family="DejaVu Serif, Georgia, serif" font-size="266" fill="{CARD}">R</text>
<g transform="translate(206,340) scale(2.4)">{g}</g>
</svg>''',encoding="utf-8")

for slug,label,accent,kind in BRANCHES:
    avatar(slug,accent,kind); wordmark(slug,label,accent,kind); svg(slug,label,accent,kind)
    avatar(slug,accent,kind,size=256)
print("ok", len(list((OUT/'png').glob('*.png'))), "png,", len(list((OUT/'svg').glob('*.svg'))), "svg")
