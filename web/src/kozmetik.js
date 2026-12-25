// Kozmetikler: hiçbiri güç vermez. n: nadirlik 0 sıradan, 1 nadir, 2 epik, 3 efsanevi. e: elmas, j: arena jetonu, sez: sezon bileti ödülü
export const KOZ={
 cer:[{id:'cer_neon',n:1,e:120},{id:'cer_buz',n:2,e:260},{id:'cer_ates',n:2,e:260},{id:'cer_galaksi',n:3,e:480},{id:'cer_jeton',n:2,j:300},{id:'cer_sezon',n:3,sez:1}],
 isim:[{id:'isim_mavi',n:1,e:100},{id:'isim_ates',n:2,e:220},{id:'isim_gokkusagi',n:3,e:400},{id:'isim_jeton',n:2,j:200},{id:'isim_sezon',n:3,sez:1}],
 gir:[{id:'gir_konfeti',n:1,e:90},{id:'gir_simsek',n:2,e:200},{id:'gir_altin',n:3,e:380},{id:'gir_jeton',n:2,j:250}],
 kut:[{id:'kut_havai',n:1,e:90},{id:'kut_para',n:2,e:210},{id:'kut_kup',n:3,e:380},{id:'kut_sezon',n:3,sez:1}],
 kap:[{id:'kap_mavi',n:0,e:0},{id:'kap_beyaz',n:0,e:0},{id:'kap_yesil',n:0,e:0},{id:'kap_mor',n:1,e:60},{id:'kap_pembe',n:1,e:60},{id:'kap_siyah',n:2,e:140},{id:'kap_altin',n:3,e:350}],
 evt:[{id:'evt_kis',n:1,e:120},{id:'evt_sakura',n:2,e:220},{id:'evt_gece',n:3,e:360}],
 gar:[{id:'gar_ahsap',n:1,e:80},{id:'gar_neon',n:2,e:180},{id:'gar_mermer',n:3,e:320}],
 isl:[{id:'isl_kar',n:1,e:150},{id:'isl_sakura',n:2,e:280},{id:'isl_fener',n:3,e:420}]}
export const KTUR=Object.keys(KOZ),kozBul=id=>Object.values(KOZ).flat().find(q=>q.id===id),SECILEN=['cer','isim','gir','kut','gar','isl']
// Başarılar: [kimlik, elmas, koşul(s,b)] — b: hesaplanmış bilgiler
export const BASARI=[['bolum5',10,s=>s.level>5],['bolum15',25,s=>s.level>15],['bolum40',60,s=>s.level>40],['musteri200',10,s=>s.served>=200],['musteri2000',40,s=>s.served>=2000],['tepsi150',20,s=>s.pans>=150],
 ['sube1',10,s=>s.sube.length>0],['sube6',40,s=>s.sube.length>5],['ekip4',15,s=>s.hire.length>3],['ilkvarlik',10,s=>s.varlik.length>0],['efsane',40,s=>s.varlik.some(q=>q.sv>4)],['garaj10',30,s=>s.garaj>=10],['milyon',50,(s,b)=>b.servet>=1e6],
 ['mac1',10,s=>s.mac.n>0],['galip10',30,s=>s.mac.g>=10],['seri5',30,s=>s.mac.en>=5],['sampiyon',100,(s,b)=>b.sampiyon>0]]
// Sezon bileti: her ay yeni sezon, 50 puanda bir basamak. u: ücretsiz sıra, b: biletli sıra. [para, elmas, eşya]
export const SEZON=Array.from({length:20},(_,i)=>({u:i%2?[0,i%4===3?10:5]:[200*(i+1),0],b:[0,15+i,{4:'isim_sezon',9:'kut_sezon',19:'cer_sezon'}[i]]})),ADIMP=50
export const sezonNo=(d=new Date())=>d.getFullYear()*12+d.getMonth()
export const ULKELER='TR AZ DE AT CH NL BE FR GB IE US CA ES PT IT GR BG RO RU UA KZ UZ TM KG PL SE NO DK FI CZ HU RS BA MK AL XK SA AE QA KW EG MA DZ TN IQ SY JO LB PK IN ID MY JP KR CN BR AR MX CO CL AU NZ ZA NG'.split(' ')
export const bayrak=u=>/^[A-Z]{2}$/.test(u||'')?String.fromCodePoint(...[...u].map(c=>127397+c.charCodeAt(0))):''
