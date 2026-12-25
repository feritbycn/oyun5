import {DatabaseSync} from 'node:sqlite'
import {AYAR,birles} from './ayar.mjs'
export const vtAc=yol=>{
  const db=new DatabaseSync(yol);db.exec(`PRAGMA journal_mode=WAL;PRAGMA foreign_keys=ON;PRAGMA busy_timeout=4000;
  CREATE TABLE IF NOT EXISTS oyuncu(id INTEGER PRIMARY KEY,tur TEXT NOT NULL DEFAULT 'gercek',ad TEXT NOT NULL,kod TEXT UNIQUE NOT NULL,jeton TEXT UNIQUE,ulke TEXT DEFAULT '',dil TEXT DEFAULT 'tr',kilik TEXT DEFAULT '{}',seviye INTEGER DEFAULT 1,durum TEXT DEFAULT '',son INTEGER DEFAULT 0,olus INTEGER,bildirim TEXT DEFAULT '{}',ceza TEXT DEFAULT '{}',
    mmr REAL DEFAULT 1000,hafta INTEGER DEFAULT 0,haftaBot INTEGER DEFAULT 0,kariyer INTEGER DEFAULT 0,g INTEGER DEFAULT 0,m INTEGER DEFAULT 0,b INTEGER DEFAULT 0,seri INTEGER DEFAULT 0,enSeri INTEGER DEFAULT 0,jetonA INTEGER DEFAULT 0,sampiyon TEXT DEFAULT '[0,0,0]',efekt TEXT DEFAULT '',efektBit INTEGER DEFAULT 0,
    servet REAL DEFAULT 0,servetOk INTEGER DEFAULT 0,kazan REAL DEFAULT 0,kazanZ INTEGER DEFAULT 0,vitrin TEXT DEFAULT '{}',kisilik TEXT DEFAULT '',beceri REAL DEFAULT .6,nakit REAL DEFAULT 0);
  CREATE INDEX IF NOT EXISTS o_h ON oyuncu(hafta DESC);CREATE INDEX IF NOT EXISTS o_k ON oyuncu(kariyer DESC);CREATE INDEX IF NOT EXISTS o_s ON oyuncu(servet DESC);CREATE INDEX IF NOT EXISTS o_a ON oyuncu(ad COLLATE NOCASE);
  CREATE TABLE IF NOT EXISTS mac(id INTEGER PRIMARY KEY,tip TEXT,a INTEGER,b INTEGER,tohum INTEGER,basla INTEGER,durum TEXT DEFAULT 'oynaniyor',loga TEXT DEFAULT '[]',logb TEXT DEFAULT '[]',sona INTEGER DEFAULT 0,sonb INTEGER DEFAULT 0,bita INTEGER DEFAULT 0,bitb INTEGER DEFAULT 0,sonuc TEXT,kazanan INTEGER DEFAULT 0,rova INTEGER DEFAULT 0,rovb INTEGER DEFAULT 0,yeni INTEGER DEFAULT 0);
  CREATE INDEX IF NOT EXISTS m_a ON mac(a,id);CREATE INDEX IF NOT EXISTS m_b ON mac(b,id);CREATE INDEX IF NOT EXISTS m_d ON mac(durum);
  CREATE TABLE IF NOT EXISTS istek(kimden INTEGER,kime INTEGER,zaman INTEGER,durum TEXT DEFAULT 'bekliyor',PRIMARY KEY(kimden,kime));
  CREATE TABLE IF NOT EXISTS arkadas(a INTEGER,b INTEGER,zaman INTEGER,PRIMARY KEY(a,b));CREATE TABLE IF NOT EXISTS engel(kim INTEGER,kimi INTEGER,zaman INTEGER,PRIMARY KEY(kim,kimi));
  CREATE TABLE IF NOT EXISTS davet(id INTEGER PRIMARY KEY,kimden INTEGER,kime INTEGER,zaman INTEGER,durum TEXT DEFAULT 'bekliyor',mac INTEGER DEFAULT 0);
  CREATE TABLE IF NOT EXISTS bildirim(id INTEGER PRIMARY KEY,oyuncu INTEGER,tur TEXT,veri TEXT,zaman INTEGER,okundu INTEGER DEFAULT 0);CREATE INDEX IF NOT EXISTS b_o ON bildirim(oyuncu,id);
  CREATE TABLE IF NOT EXISTS rapor(id INTEGER PRIMARY KEY,kimden INTEGER,kime INTEGER,mac INTEGER,kategori TEXT,metin TEXT,ek TEXT,zaman INTEGER,durum TEXT DEFAULT 'acik',karar TEXT DEFAULT '');
  CREATE TABLE IF NOT EXISTS odul(id INTEGER PRIMARY KEY,anahtar TEXT,oyuncu INTEGER,tur TEXT,sira INTEGER,veri TEXT,zaman INTEGER,alindi INTEGER DEFAULT 0,UNIQUE(anahtar,oyuncu));
  CREATE TABLE IF NOT EXISTS yedek(id INTEGER PRIMARY KEY,oyuncu INTEGER,zaman INTEGER,veri TEXT);CREATE INDEX IF NOT EXISTS y_o ON yedek(oyuncu,id);
  CREATE TABLE IF NOT EXISTS satinalma(jeton TEXT PRIMARY KEY,oyuncu INTEGER,urun TEXT,durum TEXT,zaman INTEGER);
  CREATE TABLE IF NOT EXISTS ziyaret(id INTEGER PRIMARY KEY,kim INTEGER,kimi INTEGER,zaman INTEGER);
  CREATE TABLE IF NOT EXISTS hile(id INTEGER PRIMARY KEY,oyuncu INTEGER,mac INTEGER DEFAULT 0,tur TEXT,veri TEXT,zaman INTEGER);
  CREATE TABLE IF NOT EXISTS ayar(k TEXT PRIMARY KEY,v TEXT);CREATE TABLE IF NOT EXISTS kayit(id INTEGER PRIMARY KEY,kim TEXT,islem TEXT,veri TEXT,zaman INTEGER);`)
  const on=new Map(),hz=s=>on.get(s)||(on.set(s,db.prepare(s)),on.get(s))
  const V={db,hep:(s,...p)=>hz(s).all(...p),bir:(s,...p)=>hz(s).get(...p),yap:(s,...p)=>hz(s).run(...p),
    birlikte(f){db.exec('BEGIN IMMEDIATE');try{const r=f();db.exec('COMMIT');return r}catch(e){db.exec('ROLLBACK');throw e}},
    ayar(){const r=V.bir("SELECT v FROM ayar WHERE k='ayar'");return birles(AYAR,r?JSON.parse(r.v):{})},ayarYaz(o){V.yap("INSERT INTO ayar VALUES('ayar',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v",JSON.stringify(o))},
    deger(k,v){if(v===undefined)return V.bir('SELECT v FROM ayar WHERE k=?',k)?.v;V.yap('INSERT INTO ayar VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v',k,String(v))}}
  return V}
