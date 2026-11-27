# PDF «Истории» для вычитки: python3 сайт/make_print_pdf.py  → для_вычитки/История_семьи_для_вычитки.pdf
import re,datetime,subprocess,os
s=open('сайт/book.html').read(); p=open('сайт/places.html').read()
def clean(t):
    t=re.sub(r'<meta[^>]*>','',t); t=re.sub(r'<style>[\s\S]*?</style>','',t,flags=re.I); t=re.sub(r'<script[\s\S]*?</script>','',t,flags=re.I)
    t=t.replace('<details class="more">','<details class="more" open>'); t=re.sub(r'<div class="evg"[^>]*></div>','',t)
    return re.sub(r'(src|href)="(img/[^"]+)"',r'\1="../сайт/\2"',t)
css='''@page{size:A4;margin:20mm 18mm 20mm 20mm}
body{font-family:"PT Serif","Georgia",serif;font-size:11.5pt;line-height:1.5;color:#111}
.cover{page-break-after:always;text-align:center;padding-top:70mm}.cover h1{font-size:26pt;margin:0 0 8mm}.cover p{color:#555}
.ch{page-break-before:always}.ch-tag{font-size:9pt;text-transform:uppercase;letter-spacing:.08em;color:#8a5a2b}
h2{font-size:19pt;margin:2mm 0}h3{font-size:13.5pt;margin:6mm 0 2mm;page-break-after:avoid}.when{color:#666;font-style:italic;margin-bottom:5mm}
.quote{border-left:3px solid #c9a46a;padding:1mm 0 1mm 4mm;margin:3mm 0;font-style:italic;color:#333}
.src,.chsrc{font-size:9.5pt;color:#555}details summary{display:none}details{margin:0}.next{font-size:10pt;color:#555;border-top:1px dashed #bbb;padding-top:2mm}
figure{margin:4mm 0;text-align:center;page-break-inside:avoid}figure img{max-width:100%;max-height:110mm}figcaption{font-size:9pt;color:#555}img{max-width:100%}
.levels,.lineage{display:block!important}.levels>*,.lineage>*{border:1px solid #ddd;padding:2mm 3mm;margin:0 0 2mm;page-break-inside:avoid}
.partsep{page-break-before:always;font-size:22pt;text-align:center;padding-top:60mm}a{color:inherit;text-decoration:none}p{orphans:3;widows:3}'''
d=datetime.date.today().strftime('%d.%m.%Y')
os.makedirs('для_вычитки',exist_ok=True)
open('для_вычитки/история_print.html','w').write(f'<!doctype html><html lang="ru"><head><meta charset="utf-8"><title>История семьи</title><style>{css}</style></head><body><div class="cover"><h1>Вожовы, Кольцовы, Смолины</h1><p>История семьи</p><p>версия от {d}</p></div>{clean(s)}<div class="partsep">Места, откуда родом наши предки</div>{clean(p)}</body></html>')
subprocess.run(['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','--headless=new','--disable-gpu','--no-pdf-header-footer','--print-to-pdf='+os.path.abspath('для_вычитки/История_семьи_для_вычитки.pdf'),'file://'+os.path.abspath('для_вычитки/история_print.html')],capture_output=True)
