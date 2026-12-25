# Tasarım PNG'leri ve mağaza küçük resimleri: python3 tools/gorsel.py <bundle.js> <png klasörü>
import sys,os,io,base64
from PIL import Image
from playwright.sync_api import sync_playwright
bundle,out=sys.argv[1:3];thumb=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','thumbs');os.makedirs(thumb,exist_ok=True)
FN=['kurabiye','donut','kruvasan','cupcake','makaron','pasta','altin'];PN=['kedi','kopek','marti','kaplumbaga'];CN=['ece','mert','zeynep','can','nermin-kasiyer']
D={'char':'1-karakterler','outfit':'2-kiyafetler','hat':'3-sapkalar','shoe':'4-ayakkabilar','food':'5-urunler','pet':'6-hayvanlar','crew':'7-calisanlar','gozluk':'8-gozlukler','aks':'9-aksesuarlar'}
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_page();g.on('pageerror',lambda e:print('ERR',e));g.set_content('<body></body>');g.add_script_tag(path=bundle);g.wait_for_function('window.OK')
    cat=g.evaluate('CAT');jobs=[(k,r[0],r[0]) for k in cat for r in cat[k]]+[('food',i,n) for i,n in enumerate(FN)]+[('pet',i,n) for i,n in enumerate(PN)]+[('crew',i,n) for i,n in enumerate(CN)]
    for k,i,n in jobs:
        tall=k in('char','outfit','crew');w,h=(1200,1600) if tall else (1400,1400)
        im=Image.open(io.BytesIO(base64.b64decode(g.evaluate('([k,i,w,h])=>shot(k,i,w,h)',[k,i,w,h]).split(',')[1])));p=os.path.join(out,D[k]);os.makedirs(p,exist_ok=True)
        if n!='yok': im.save(os.path.join(p,n+'.png'))
        if k=='aks' and n!='yok': im=im.crop((610,560,1010,960) if 'saat' in n else (850-350,380,900,780))
        im.resize((132,176) if tall else (132,132),Image.LANCZOS).save(os.path.join(thumb,f'{k}_{n}.webp'),quality=82,method=6)
    # Mal varlığı: 10-mal-varligi/<kategori>/<kimlik>/seviye-1..5.png
    MK={'ev':'kulube sehirevi modernev','villa':'tasvilla sahilvilla','malikane':'malikane','otomobil':'sehirli sedan','spor':'yarisci super','suv':'arazi','yat':'yat','helikopter':'helikopter','jet':'jet','ada':'ada','isletme':'market otel'}
    for c in MK:
        for i in MK[c].split():
            for l in range(1,6):
                im=Image.open(io.BytesIO(base64.b64decode(g.evaluate('([i,l])=>shot("mal",[i,l],1200,1070)',[i,l]).split(',')[1])));p=os.path.join(out,'10-mal-varligi',c,i);os.makedirs(p,exist_ok=True);im.save(os.path.join(p,f'seviye-{l}.png'))
                im.resize((240,214),Image.LANCZOS).save(os.path.join(thumb,f'mal_{i}_{l}.webp'),quality=80,method=6)
    b.close()
