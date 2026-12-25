# Tasarım PNG'leri ve mağaza küçük resimleri: python3 tools/gorsel.py <bundle.js> <png klasörü>
import sys,os,io,base64
from PIL import Image
from playwright.sync_api import sync_playwright
bundle,out=sys.argv[1:3];thumb=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','thumbs');os.makedirs(thumb,exist_ok=True)
FN=['kurabiye','donut','kruvasan','cupcake','makaron','pasta','altin'];PN=['kedi','kopek','marti','kaplumbaga'];CN=['ece','mert','zeynep','can','nermin-kasiyer']
D={'char':'1-karakterler','outfit':'2-kiyafetler','hat':'3-sapkalar','shoe':'4-ayakkabilar','food':'5-urunler','pet':'6-hayvanlar','crew':'7-calisanlar'}
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_page();g.on('pageerror',lambda e:print('ERR',e));g.set_content('<body></body>');g.add_script_tag(path=bundle);g.wait_for_function('window.OK')
    cat=g.evaluate('CAT');jobs=[(k,r[0],r[0]) for k in cat for r in cat[k]]+[('food',i,n) for i,n in enumerate(FN)]+[('pet',i,n) for i,n in enumerate(PN)]+[('crew',i,n) for i,n in enumerate(CN)]
    for k,i,n in jobs:
        tall=k in('char','outfit','crew');w,h=(1200,1600) if tall else (1400,1400)
        im=Image.open(io.BytesIO(base64.b64decode(g.evaluate('([k,i,w,h])=>shot(k,i,w,h)',[k,i,w,h]).split(',')[1])));p=os.path.join(out,D[k]);os.makedirs(p,exist_ok=True)
        if n!='yok': im.save(os.path.join(p,n+'.png'))
        im.resize((132,176) if tall else (132,132),Image.LANCZOS).save(os.path.join(thumb,f'{k}_{n}.webp'),quality=82,method=6)
    b.close()
