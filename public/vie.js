// VIE VERE. Le schede delle case, viste in Street View (appunti in riferimenti/via-santa-sofia.md del progetto).
// Chiave = numero OpenStreetMap dell'edificio. Chi non ha scheda ne riceve una coerente con la via in cui sta.
import {penna} from './facciate.js'
const {min,max,hypot,round,floor,sin,cos,abs,PI}=Math
const al=(h,f='alta',o={})=>({h,f,...o}),liscio=(h,int,o={})=>({t:'liscio',h,int,...o}),portico=(h,arco,sost,o={})=>({t:'portico',h,arco,sost,...o})
const B=(da,a,t='ferro',o={})=>({da,a,t,...o})

// case della mappa che dal vero non si vedono (coprirebbero la vista): al loro posto muri, giardini, alberi
export const SALTA={3:new Set([29494033,155077980,366349754,366349755,132000691]),2:new Set([131997423,131996556,132000664,132000756,131997643,131997173,132000863,132000914,131987245,131996540,131997390,131987756,131996526,131997079]),1:new Set([131987814,131987480,131986595,131990897])}

export const SCHEDE={
 // ================= 7. IL TRATTO DELL'80 =================
 132000329:{w:'rosso',passo:2.6,per:'verde',g:portico(3.7,'tondo','pilastro'),p:[al(3.3),al(2.9,'media')]},
 132001140:{w:'rosso',passo:2.7,per:'verde',g:portico(3.7,'tondo','pilastro'),p:[al(3.3),al(2.9,'media')]},
 132000633:{w:'crema',passo:3.3,per:'verde',g:portico(4,'tondo','pilastro',{fw:'bugnato',int:['grata','verde','grata']}),p:[al(3.4,'alta',{balc:[B(1)]}),al(2.9,'media')]}, // il 76
 132000310:{w:'pesca',passo:4.6,per:'notte',chiuse:.75,g:portico(4.2,'basso','colonna',{rib:.34,sopra:1.25,rc:.34,int:['grata']}),p:[al(3.6,'alta'),al(2.5,'quadra')]},
 // la casa: archi larghi e bassi su colonne di pietra, grate a ricci, cancellone scuro, due balconi bombati verso la chiesa
 132001259:{w:'pesca',passo:4.7,per:'notte',chiuse:.75,gronda:.3,lampione:0,g:portico(4.3,'basso','colonna',{int:['grata','grata','cancello','grata'],cm:'grigio',sopra:1.3,rib:.34,rc:.36}),
  p:[al(3.7,'alta',{balc:[B(2,2,'bombato',{m:1.7}),B(3,3,'bombato',{m:1.7})]}),al(2.5,'quadra')],
  extra:(P,k)=>{const c=k.c(2);P.rect('ottanta',c+1.55,c+2.03,2.0,2.48,-2.5);const o=k.ord(2)*k.bw;for(let j=0;j<k.n;j++){const t=(j+.5)*k.bw;P.rect('ferro',t-.3,t+.3,.12,.38,-2.53)}
   // la targhetta si ripete in ceramica sulla colonna del cancello, dove la vede chi guida
   P.box('bianco',o-.36,o+.36,3.0,3.72,.05,.09);P.rect('ottanta',o-.33,o+.33,3.03,3.69,.1)}},
 131997102:{w:'pesca',passo:4.2,per:'notte',chiuse:.75,gronda:.3,g:portico(4.2,'basso','colonna',{rib:.34,sopra:1.25,rc:.34,int:['grata','legno','grata']}),p:[al(3.6,'alta'),al(2.5,'quadra')]}, // 82
 132000985:{w:'paglia',passo:3.3,per:'verde',g:portico(3.7,'tondo','pilastro',{int:['cancello','grata']}),p:[al(3.3),al(2.8,'media')]}, // 84
 132001281:{w:'crema',passo:3.2,per:'verde',g:portico(3.8,'tondo','pilastro'),p:[al(3.4),al(3,'media')], // 65a, col corpo sporgente su mensole
  extra:(P,k)=>{const c=k.c(1);P.box('crema',c-.8,c+.8,k.gh+.6,k.tetto+1.6,0,.75);P.box('coppi',c-1,c+1,k.tetto+1.6,k.tetto+1.8,-.2,.95);for(const s of[-.5,.5])P.box('pietra',c+s-.14,c+s+.14,k.gh+.1,k.gh+.6,0,.6)}},
 // di fronte: palazzo chiaro, NIENTE portico
 131997259:palazzoChiaro(),
 131999257:palazzoChiaro(),
 131997385:{w:'fascepietra',passo:3.4,per:'verde',g:liscio(4.2,['rombi','portoneverde','rombi'],{w:'fascepietra'}),p:[al(3.6,'timpano',{w:'avorio',per:null}),al(3,'media',{w:'avorio'})]},
 131997220:{w:'cemento',passo:3.3,g:{t:'pilotis',h:3.4,pil:4},p:[al(3,'striscia',{w:'bianco',balc:[B(0,3,'sbarre',{m:0})]}),al(3,'striscia',{w:'bianco'})],nudo:1,gronda:.2,cg:'cemento'},
 131997336:ocra(),132000641:ocra(),
 // ================= 1-2. PIAZZA E VIA DEL SANTO =================
 131997757:{w:'rosso',passo:3.3,per:'verde',g:portico(4.2,'tondo','colonna',{int:['negozio']}),p:[al(3.7,'arco',{per:null,balc:[B(1,1),B(3,3)]}),al(3.2,'arco',{per:null})]},
 131997252:{w:'crema',passo:3.3,per:'verde',g:portico(4,'tondo','pilastro',{int:['negozio']}),p:[al(3.4),al(3,'media')],extra:tenda('gatta')},
 131997530:{w:'giallo',passo:3.2,per:'verde',g:portico(4,'tondo','pilastro',{int:['negozio']}),p:[al(3.4,'alta',{balc:[B(1)]}),al(3,'media')]},
 131999739:{w:'crema',passo:3.1,per:'verde',g:portico(4,'tondo','pilastro'),p:[al(3.4,'alta',{balc:[B(1),B(3)]}),al(3,'media')]},
 132001206:{w:'giallo',passo:3.1,per:'verde',g:portico(3.8,'tondo','colonna'),p:[al(3.3,'alta',{balc:[B(0)]}),al(3,'media')]},
 131997880:{w:'giallo',passo:3.1,per:'marrone',g:portico(4.1,'tondo','pilastro',{int:['negozio']}),p:[al(3.4,'alta',{balc:[B(1)]}),al(2.9,'media')]},
 132001059:{w:'crema',passo:3.6,per:null,g:liscio(4.6,['ricci','ricci','portone','ricci','ricci'].map(k=>k==='ricci'?'grata':k),{w:'bugnato'}),p:[al(3.9,'arco',{grata:'ricci',balc:[B(1,3,'ferro',{m:.2})]}),al(3.1,'alta',{per:'verdegrigio'})]},
 131996833:{w:'ocra',passo:3.6,per:'verde',g:portico(5.1,'tondo','pilastro'),p:[al(3.4),al(2.9,'media')]},
 131998028:{w:'crema',passo:3.6,per:'verde',g:portico(4.9,'tondo','pilastro'),p:[al(3.4),al(2.9,'media')]},
 131996572:{w:'pietrabruna',passo:3.7,g:liscio(4.6,['rombi','portoneverde','rombi'],{w:'fascepietra'}),p:[al(4,'timpano'),al(3.2,'media')],spigoli:'conci'},
 131987786:{w:'pietrabruna',passo:3.6,g:liscio(4.6,['rombi','portoneverde','rombi'],{w:'pietrabruna'}),p:[al(4,'timpano'),al(3.2,'media')]},
 131987821:{w:'avorio',passo:3.6,g:liscio(4.5,['rombi','portone','rombi'],{zoc:'bugnato',zh:1.1}),p:[al(4,'timpano',{grata:'rombi'}),al(3.2,'media',{per:'verdegrigio'})]},
 131987907:{w:'crema',passo:3.4,per:'verde',g:portico(4.1,'tondo','pilastro'),p:[al(3.5,'porta',{balc:[B(2,5,'ferro',{m:.2,fiori:'fucsia'})]}),al(3,'media')]},
 // chiude la via: palazzo di pietra bianca coi merli
 131987889:{w:'bianco',passo:4,merli:1,g:liscio(5,['rombi','portone','rombi'],{w:'conci'}),p:[al(4.3,'trifora',{luci:2,w:'conci',balc:[B(1,2,'pietra',{m:.6})]}),al(3.9,'arco',{w:'conci'})]},
 131991675:{w:'crema',passo:3.3,per:'verde',g:portico(4,'tondo','pilastro'),p:[al(3.4),al(3,'media')]},
 // ================= 3. VIA SAN FRANCESCO E MUSME =================
 131997004:{w:'fasce',passo:3.4,g:liscio(4.4,['nmoda'],{w:'fasce'}),p:[al(3.6,'alta',{w:'fasce'}),al(3,'media',{w:'fasce'})],extra:tende},
 131997349:{w:'conci',passo:3.6,spigoli:'bugnatochiaro',g:liscio(4.6,['nmoda','portone','nmoda'],{w:'bugnatochiaro'}),p:[al(3.9,'alta'),al(3.5,'alta'),al(3.2,'media')],extra:tende},
 131996658:{w:'paglia',passo:3.5,per:'verde',lampione:1,g:portico(4.4,'tondo','colonna',{cm:'pietra'}),p:[al(3.5),al(3,'media')]},
 131997489:antico(),132001067:antico(),
 131996526:{w:'paglia',passo:3.3,per:'verde',g:portico(4.2,'tondo','colonna',{cm:'pietra'}),p:[al(3.4,'alta',{balc:[B(2)]}),al(3,'media')]},
 131987273:{w:'rosa',passo:3.3,per:'verde',g:portico(4.1,'tondo','pilastro'),p:[al(3.4,'alta',{balc:[B(1)]}),al(3,'media')]},
 131990697:{w:'bianco',passo:3,nudo:1,cg:'bianco',spigoli:0,lesene:'bianco',g:liscio(6,['-','legno','-']),p:[al(5,['-','arco','-'],{per:null,fascia:'bianco'})],extra:barocca}, // S. Margherita
 // ================= 4. SAN FRANCESCO =================
 131986164:{w:'rosa',passo:3.6,per:'marrone',g:portico(4.5,'tondo','pilastro',{pm:'rosaocra',am:'mrosso',gh:'mrosso',int:['arcomattone','grata']}),p:[al(3.4),al(2.9,'media')]},
 131987808:{w:'mbruno',passo:3.5,nudo:1,cieco:1,cg:'mrosso',g:portico(5,'tondo','colonna',{cm:'bianco',am:'mchiaro',gh:'mchiaro',fw:'mbruno',int:['arcomattone','-','portoncino','-']}),p:[al(3,'-',{fascia:'mrosso'}),al(5,['arco','-'],{per:null,cor:'mrosso',fascia:0})],lesene:'mrosso',extra:campaniletto},
 131987189:{w:'fascepietra',passo:3.4,per:'verde',g:portico(4,'tondo','pilastro',{pm:'conci'}),p:[al(3.4),al(3,'media')]},
 131990845:{w:'rosa',passo:4.4,per:'marrone',g:portico(4.6,'tondo','pilastro',{pm:'grigio',am:'mrosso',gh:'mrosso',pw:.5}),p:[al(3.4),al(2.9,'media')]}, // il grande arco d'angolo
 // ================= 5. IMBOCCO DI VIA SANTA SOFIA =================
 131986927:{w:'paglia',passo:4.2,per:'verde',lampione:0,g:liscio(4,['vetrata'],{w:'verdone'}),p:[al(3.3),al(2.8,'media')],extra:nane}, // Da Nane della Giulia
 131999891:{w:'crema',passo:2.2,per:'marrone',g:portico(4.5,'tondo','pilastro',{int:['arcomattone','grata']}),p:[al(3.5,'porta',{balc:[B(0,0,'ferro',{m:.2})]}),al(3,'media')]},
 131999277:{w:'crema',passo:2.2,per:'marrone',g:portico(4.5,'tondo','pilastro',{int:['arcomattone','grata']}),p:[al(3.5),al(3,'media')]},
 131996516:{w:'crema',passo:2.5,per:'marrone',g:portico(4.4,'tondo','pilastro',{int:['negozio','portoncino']}),p:[al(3.4,'alta',{balc:[B(1)]}),al(3,'media')]},
 132000915:{w:'mbruno',passo:3,per:'marrone',g:portico(3.9,'tondo','pilastro',{pm:'grigio',gh:'grigio'}),p:[al(3.3,'media'),al(2.8,'media'),al(2.6,'media')]},
 132000586:{w:'ocra',passo:3.1,per:'verde',g:portico(3.8,'tondo','pilastro'),p:[al(3.3),al(2.8,'media')]},
 132000428:{w:'rosa',passo:3,per:'verdegrigio',g:portico(3.8,'basso','colonna'),p:[al(3.3),al(2.8,'media')]},
 // ================= 6. INCROCI A META' VIA =================
 131996830:{w:'ocra',passo:3.9,per:'verde',g:portico(4.1,'basso','pilastro',{int:['negozio']}),p:[al(3.5,'porta',{balc:[B(0,9,'sbarre',{m:.6})]}),al(3,'media')]},
 131997394:{w:'ocra',passo:3.9,per:'verde',g:portico(4.1,'basso','pilastro',{int:['negozio']}),p:[al(3.5,'porta',{balc:[B(0,9,'sbarre',{m:.6})]}),al(3,'media')]},
 131996661:{w:'giallo',passo:3.6,per:'verde',g:liscio(4,['ngiallo','ngiallo','portoncino','ngiallo']),p:[al(3.3),al(3,'media')]},
 131997233:{w:'giallo',passo:3.6,per:'verde',g:liscio(4,['ngiallo','portoncino','ngiallo']),p:[al(3.3),al(3,'media')]},
 131999659:{w:'crema',passo:3.4,per:'marrone',g:liscio(3.6,['grata','portoncino','grata','grata']),p:[al(3.2,'media')]},
 131997373:condominio(),131996442:{w:'mattonerosa',passo:3.2,per:'marrone',g:portico(3.8,'basso','pilastro'),p:[al(3.3),al(2.9,'media')]},
 // ================= 9. VIA GABELLI E OSPEDALE =================
 131997061:{w:'mrosso',passo:3.6,per:'verde',cg:'pietra',g:liscio(3.9,['grata','portone','grata','grata'],{zoc:'pietra'}),p:[al(3.6,'arco',{per:null}),al(3,'media')],spigoli:'conci'},
 132000735:{w:'bianco',passo:3.6,per:'verdegrigio',g:portico(3.9,'basso','pilastro'),p:[al(3.4,'alta',{balc:[B(1)]}),al(3,'media')]},
 131996439:{w:'bianco',passo:3.6,per:'verdegrigio',g:portico(3.9,'basso','pilastro'),p:[al(3.4,'alta',{balc:[B(0)]}),al(3,'media')]},
 131997162:{w:'crema',passo:3.3,per:'verde',g:liscio(4,['grata','legno','grata']),p:[al(3.5,'porta',{balc:[B(0,2,'pietra',{m:.3})]}),al(3,'media')]},
 131996570:{w:'crema',passo:3.3,per:'verde',g:liscio(4,['grata']),p:[al(3.5),al(3,'media')]},
 131999763:{w:'bianco',passo:3,per:'verde',g:portico(4,'tondo','pilastro'),p:[al(3.4,'alta',{balc:[B(0,1,'pietra')]}),al(3,'media')]},
 131987712:{w:'pannelli',passo:3.6,nudo:1,cg:'cemento',gronda:.15,g:liscio(3.8,['vetrata']),p:[al(3.2,'striscia',{cor:null}),al(3.2,'striscia',{cor:null}),al(3.2,'striscia',{cor:null})]},
 131986728:padiglione(),
 // ================= VIA OSPEDALE CIVILE =================
 131990373:{w:'arancio',passo:3.2,per:'verde',g:portico(4,'tondo','pilastro'),p:[al(3.4),al(3,'media')]},
 131996602:{w:'corallo',passo:3.2,per:'verde',g:portico(4,'tondo','pilastro'),p:[al(3.4,'alta',{balc:[B(1)]}),al(3,'media')]},
 131997382:{w:'rosa',passo:3.2,per:'verde',g:liscio(3.9,['grata','portone','grata']),p:[al(3.4),al(3,'media')]},
 131997683:{w:'bianco',passo:3.8,per:null,g:portico(5.2,'tondo','pilastro',{pm:'bugnato',am:'bugnato',pw:.55}),p:[al(3.8,'timpano'),al(3.1,'media')]},
 131996688:{w:'bianco',passo:3.8,per:null,g:portico(5.2,'tondo','pilastro',{pm:'bugnato',am:'bugnato',pw:.55}),p:[al(3.8,'timpano'),al(3.1,'media')]},
 // ================= 10. VIA CESAROTTI =================
 131989678:{w:'bianco',passo:3.8,per:'verdegrigio',g:liscio(4,['grata','grata','portone','grata','grata']),p:[al(3.4),al(2.7,'media')]},
 132000576:{w:'crema',passo:3.3,per:'verde',g:portico(4,'tondo','pilastro'),p:[al(3.4,'porta',{balc:[B(1,2,'ferro',{fiori:'fucsia'}),B(5,6,'ferro',{fiori:'fucsia'})]}),al(3,'media')]},
 132001391:{w:'paglia',passo:3.3,per:'marrone',g:portico(4,'tondo','colonna'),p:[al(3.4,'porta',{balc:[B(1,1,'ferro',{m:.2,fiori:'fucsia'}),B(3,3,'ferro',{m:.2,fiori:'fucsia'})]}),al(3,'media')]},
 132000891:{w:'giallo',passo:3.3,per:'verde',g:liscio(4,['grata','legno','grata']),p:[al(3.4),al(3,'media')]},
 131986638:{w:'crema',passo:3.3,per:'verde',g:liscio(4,['grata','portone','grata']),p:[al(3.4,'alta',{balc:[B(1)]}),al(3,'media')]},
 131997763:{w:'mrosso',passo:3.6,per:null,cg:'mchiaro',g:portico(4.3,'tondo','pilastro',{pm:'mrosso',am:'mrosso',gh:'mchiaro'}),p:[al(3.6,'-',{fascia:'mchiaro'}),al(2.8,'arco',{cor:'mchiaro'})],extra:loggia},
}
const ROMA={
 // 1. fine di via Umberto I: palazzo antico, finestre gotiche
 131986834:gotica(),131986697:gotica(),
 131997497:{w:'crema',passo:3.4,per:'verde',g:liscio(4,['negozio','portone','negozio']),p:[al(3.4,'alta',{balc:[B(1)]}),al(3,'media')]},
 131996920:{w:'bianco',passo:2.9,per:'verdegrigio',g:liscio(4.4,['negozio']),p:[al(3.6,'porta',{balc:[B(0,1)]}),al(3.3,'porta',{balc:[B(0,1)]}),al(3,'media')]},
 // 2. ponte: casa bianca sull'acqua, palazzo a cuneo con il bovindo
 131990424:{w:'bianco',giro:1,passo:3.1,per:'verde',g:liscio(3.6,['grata']),p:[al(3.3,'porta',{balt:1,balc:[B(0,0,'ferro',{m:.6}),B(2,2,'ferro',{m:.6})]}),al(3,'media')]},
 131987480:{w:'avorio',passo:3.2,per:'verde',g:portico(4,'tondo','pilastro'),p:[al(3.4),al(3,'media')]},
 // 3. primo tratto
 131986639:{w:'bianco',passo:3.4,per:'verde',g:portico(4.1,'tondo','pilastro'),p:[al(3.5,'porta',{balc:[B(1,2)]}),al(3,'media')]},
 131991559:{w:'paglia',passo:5,per:'verde',g:portico(4.5,'basso','pilastro',{int:['negozio']}),p:[al(3.4),al(2.9,'media')]},131986247:{w:'paglia',passo:5,per:'verde',g:portico(4.5,'basso','pilastro',{int:['negozio']}),p:[al(3.4),al(2.9,'media')]},
 131987838:{w:'bianco',passo:4.3,per:'verde',gronda:.7,g:portico(4.6,'basso','pilastro',{int:['negozio']}),p:[al(3.7,'porta',{balc:[B(1,2,'pietra',{m:.8})]}),al(3.2,'media')],extra:dentelli},
 131991808:{w:'giallo',passo:3.6,per:'verde',lampione:1,g:liscio(4.4,['nmoda','negozio'],{w:'bugnato'}),p:[al(3.4),al(3,'media')]},131990516:{w:'crema',passo:3.2,per:'verde',lampione:1,g:liscio(4.4,['nmoda'],{w:'bugnato'}),p:[al(3.4),al(3,'media')]},
 // 4. archi alti
 131991505:archialti('crema'),131990255:archialti('avorio'),131991907:archialti('crema'),
 131986494:{w:'giallo',passo:3.6,per:'verde',g:liscio(4,['negozio','portoncino','negozio']),p:[al(3.4,'alta',{balc:[B(1)]}),al(3,'media')]},
 131987679:galleria(),131989731:galleria(),131986459:galleria(),
 // 5. SANTA MARIA DEI SERVI: fianco di mattoni, davanti il portico alto e sottile sul muretto
 131987848:{w:'mbruno',passo:3.7,nudo:1,cieco:1,lampione:0,cg:'mrosso',arretra:4.6,gronda:.6,g:portico(6.7,'tondo','colonna',{w:'crema',cm:'marmotondo',am:'crema',gh:'bianco',rc:.18,d:4.5,fw:'mbruno',muretto:.7,sopra:1.15,cornice:'pietra',int:['-','-','arcomattone','-','-']}),
  p:[al(3.6,'-',{fascia:0}),al(6.4,['arcogrande','-','-'],{per:null,cor:'mrosso',fascia:0})],extra:servi},
 // 6. casa rosa e pietra a vista
 131991840:{w:'rosa',passo:2.9,per:'verde',g:portico(3.6,'basso','colonna',{int:['negozio']}),p:[al(3.4,'porta',{balc:[B(0,2,'ferro',{m:.4,fiori:'fucsia'})]}),al(3,'media')]},
 131990410:{w:'conci',passo:2.2,per:'marrone',g:liscio(4,['negozio']),p:[al(3.4),al(3,'media')],extra:tende},131989158:{w:'paglia',passo:3.6,per:'verde',g:liscio(4,['negozio']),p:[al(3.4),al(3,'media')],extra:tende},
 131987499:{w:'cemento',passo:4,per:null,cg:'cemento',nudo:1,g:portico(3.6,'architrave','pilastro',{int:['vetrata'],sopra:.7}),p:[al(3.2,'moderna'),al(3.2,'moderna'),al(3,'moderna')]},131990670:{w:'bianco',passo:3.4,per:'verde',g:portico(3.6,'architrave','pilastro',{int:['nmoda'],sopra:.7}),p:[al(3.3),al(3,'media')]},
 // 7. BANCA D'ITALIA
 131989469:{w:'calcestruzzo',passo:13,nudo:1,cg:'calcestruzzo',gronda:.9,lampione:0,g:portico(6.2,'basso','pilastro',{d:1.1,pw:.5,int:['-'],fw:'vetrata',gh:'calcestruzzo',imposta:.9,sopra:.8}),p:[0,1,2].map(()=>al(3.1,'-',{fascia:'calcestruzzo'})),extra:banca},
 131986584:{w:'giallo',passo:2.6,per:'verde',g:portico(3.9,'tondo','pilastro',{int:['negozio']}),p:[al(3.4),al(3,'media')]},131991034:{w:'giallo',passo:3,per:'verde',g:portico(3.9,'tondo','pilastro',{int:['negozio']}),p:[al(3.4,'alta',{balc:[B(0)]}),al(3,'media')]},
 131986636:{w:'bianco',passo:3.4,per:'verde',g:portico(4.2,'tondo','pilastro',{int:['negozio']}),p:[al(3.5,'porta',{balc:[B(0),B(2)]}),al(3.3,'porta',{balc:[B(1)]}),al(3,'media')]},
 // 8. secondo tratto
 131987126:{w:'mattonerosa',passo:3.6,per:'verde',g:portico(4,'tondo','pilastro',{int:['negozio']}),p:[al(3.5,'porta',{balc:[B(1,1,'pietra',{m:.3,d:1.2})]}),al(3,'media')]},
 131986656:{w:'bianco',passo:3.4,per:'verde',g:portico(4,'tondo','pilastro',{int:['negozio']}),p:[al(3.4),al(3,'media')]},131991541:{w:'crema',passo:3.5,per:'marrone',g:portico(4.2,'tondo','pilastro',{int:['nmoda','negozio']}),p:[al(3.4,'alta',{balc:[B(1)]}),al(3,'media'),al(2.5,'quadra')]},
 131991160:{w:'arancio',passo:2.9,per:'verde',spigoli:'bianco',g:portico(4,'tondo','pilastro',{int:['negozio']}),p:[al(3.4),al(3,'media')]},
 131987346:{w:'crema',passo:3.3,per:'verde',g:portico(4.1,'tondo','pilastro',{int:['negozio']}),p:[al(3.4,'alta',{balc:[B(1),B(3)]}),al(3,'media')]},131986308:{w:'bianco',passo:3.6,per:'verdegrigio',g:portico(4.3,'tondo','pilastro',{int:['negozio','nmoda']}),p:[al(3.4),al(3,'media'),al(2.5,'quadra')]},
 131989538:{w:'giallo',passo:4.8,per:'verde',g:portico(4.7,'tondo','pilastro',{int:['negozio']}),p:[al(3.6,'porta',{balc:[B(0,2,'ferro',{m:.3,fiori:'rosa'})]}),al(3,'media')]},
 131997216:{w:'conci',passo:3.4,per:null,lampione:0,g:liscio(5.2,['nmoda','negozio','portone','nmoda'],{w:'bugnatochiaro'}),p:[al(3.7,'timpano'),al(3.2,'media')]},131999829:{w:'conci',passo:3.4,per:null,g:liscio(5.2,['nmoda','negozio','portone','nmoda'],{w:'bugnatochiaro'}),p:[al(3.7,'timpano'),al(3.2,'media')]},
 131997506:{w:'terracotta',passo:3,per:'verde',lampione:1,g:liscio(4.2,['negozio','portoncino','negozio','nmoda']),p:[al(3.4),al(3,'media')]},
 131987294:{w:'bianco',passo:4.2,per:null,nudo:1,cg:'pietra',g:portico(4.4,'architrave','pilastro',{pm:'avorio',pw:.42,int:['nmoda','negozio'],sopra:.6}),p:[al(3.3,'moderna',{cor:'pietra'}),al(3.2,'moderna',{cor:'pietra'}),al(3,'moderna',{cor:'pietra'})]},
 131987520:{w:'crema',passo:3.5,per:'verde',g:liscio(4.4,['nmoda','negozio','portone','nmoda']),p:[al(3.4,'alta',{balc:[B(1,2,'ferro',{m:.4})]}),al(3,'media')]},
 // 9. Canton del Gallo
 131991336:{w:'crema',passo:3.5,per:'verde',nudo:1,g:liscio(4.5,['nmoda']),p:[al(3.4,'alta',{balc:[B(1)]}),al(3.2),al(3.1),al(2.8,'media')],extra:spigolo},131986991:{w:'crema',passo:3.5,per:'verde',nudo:1,g:liscio(4.5,['nmoda']),p:[al(3.4,'alta',{balc:[B(1)]}),al(3.2),al(3.1),al(2.8,'media')],extra:spigolo},
}
// LE PIAZZE (appunti in riferimenti/le-piazze.md)
const MUNICIPIO={w:'conci',passo:3.8,per:null,nudo:1,cg:'bianco',gronda:.7,lampione:0,g:portico(6,'tondo','pilastro',{pm:'bugnatochiaro',am:'conci',int:['vetrata','portone'],sopra:.7}),p:[al(4.2,'timpano',{cor:'bianco',balc:[B(2,3,'pietra',{m:.3})]}),al(3.6,'alta',{cor:'bianco'})]}
const MEDIEVALE={w:'mbruno',passo:3.8,per:null,cg:'conci',lampione:1,g:liscio(4.6,['negozio','nmoda','portone','negozio']),p:[al(4,'gotico',{cor:'pietra'}),al(3.2,'arco',{cor:'pietra'})]}
Object.assign(ROMA,{131987818:MUNICIPIO,366349753:MUNICIPIO,131997723:MEDIEVALE,131997362:MEDIEVALE,132000745:MEDIEVALE,
 131987125:{w:'bianco',passo:3.4,per:'scura',lampione:0,g:liscio(5,['grata','portone','grata']),p:[al(3.5,'alta'),al(3,'media')]},
 131991076:{w:'bianco',passo:3,per:'scura',lampione:0,g:liscio(5,['negozio']),p:[al(3.4,'alta'),al(3,'media')]},131987123:{w:'crema',passo:3,per:'verde',g:portico(3.7,'basso','pilastro',{int:['vetrata','negozio']}),p:[al(3.3),al(2.8,'media')]},
 131987573:{w:'mattonerosa',passo:4,per:null,cg:'bianco',gronda:.7,spigoli:'bianco',g:portico(5,'tondo','colonna',{cm:'pietratonda',rc:.4,am:'bianco',gh:'bianco',int:['nmoda','negozio'],sopra:.7}),p:[al(4,'timpano',{cor:'bianco'}),al(3.6,'alta',{cor:'bianco'}),al(2.6,'quadra',{cor:'bianco'})]}, // Debite
 131965839:{w:'avorio',passo:4.6,per:null,spigoli:'conci',gronda:.8,lampione:0,g:liscio(5.6,['rombi','rombi','portone','rombi'],{w:'bugnatochiaro',zoc:'pietra',zh:1}),p:[al(4.4,'timpano',{cor:'pietra'}),al(3.6,'alta',{cor:'pietra'})]}, // Monte di Pieta'
 132000376:{w:'mchiaro',passo:6,nudo:1,cieco:1,lampione:0,cg:'conci',gronda:.5,g:liscio(5,['-'],{w:'mchiaro'}),p:[al(5,'-',{fascia:0}),al(5,'-',{fascia:0})],extra:(P,k)=>{const c=k.len/2,y=k.tetto-3.4;P.tondo('conci',c,y,1.7,.12,24);P.tondo('scuro',c,y,1.3,.16,24);P.box('conci',c-1.7,c+1.7,0,4.3,0,.2);P.rect('rossoscuro',c-1.2,c+1.2,0,3.8,.22);for(let t=.6;t<k.len;t+=1.1)P.arcuato('conci',t,.7,k.tetto-1.3,k.tetto-.9,.35,.1)}}, // Santa Lucia
 131997666:{w:'bianco',passo:3.2,per:null,nudo:1,cg:'cemento',gronda:.3,lampione:0,g:liscio(4,['vetrata','nmoda']),p:[0,1,2,3].map(()=>al(3,'striscia',{cor:null}))},
})
Object.assign(SCHEDE,ROMA)
function palazzoChiaro(){return {w:'crema',passo:2.9,per:'notte',chiuse:.5,gronda:.6,lampione:0,g:liscio(4.6,['rombi','rombi','rombi','rombi','portone','rombi','rombi','rombi'],{zoc:'pietra',zh:.8}),p:[al(4.1,'alta',{balc:[B(4,4,'ferro',{m:.4})]}),al(3.7,'alta'),al(1.2,'piccola',{per:null})]}}
function ocra(){return {w:'ocra',passo:5.2,per:'verde',g:portico(4.4,'tondo','pilastro',{int:['negozio','legno'],sopra:.5}),p:[al(3.5,['porta','alta'],{balc:[B(1,1,'pietra',{m:1.5})]}),al(3,'media')]}}
function gotica(){return {w:'consumato',passo:4.4,per:null,g:portico(4.3,'basso','pilastro',{gh:'rosaocra',pw:.42}),p:[al(3.9,'gotico',{cor:'pietra'}),al(3,'media',{per:'marrone'})]}}
function archialti(w){return {w,passo:3.4,per:'verde',lampione:0,g:portico(6.6,'tondo','colonna',{cm:'pietra',int:['negozio'],sopra:.6}),p:[al(3.2),al(2.7,'media')],extra:(P,k)=>{for(let j=0;j<k.n;j++){P.box('soffitto',j*k.bw,(j+1)*k.bw,3.45,3.62,-2.6,-1.0);P.ferro('ringhiera',j*k.bw+.1,(j+1)*k.bw-.1,3.62,4.5,-1.05)}}}}
function galleria(){return {w:'nocciola',passo:4.2,nudo:1,cg:'pietra',lampione:0,g:portico(5.8,'tondo','pilastro',{int:['vetrata','nmoda'],gh:'bianco',sof:'cassettoni',fw:'crema',sopra:.7}),p:[al(3.2,'media',{cor:'pietra',per:null}),al(3.1,'media',{cor:'pietra',per:null}),al(3,'media',{cor:'pietra',per:null})]}}
function bovindo(P,k){const t=k.rev?k.len-1.6:1.6,{Z,at}=P,r=1.9;P.colonna(k.notte?'crema':'crema',t,-.2,k.gh,k.tetto+.6,r,12,r);for(let q=0;q<5;q++)for(let i=0;i<5;i++){const a=PI*(.1+.2*i),w=.36,y=k.gh+.8+q*3.25,p=(u,z)=>at(t+cos(a)*(r+.05)-sin(a)*u,z,-.2+sin(a)*(r+.05)+cos(a)*u);Z.quad(p(-w,y),p(w,y),p(w,y+2),p(-w,y+2),(q+i)%3?'vetro':'acceso')}
 for(let q=0;q<6;q++)P.colonna('pietra',t,-.2,k.gh+q*3.3-.1,k.gh+q*3.3+.12,r+.14,12,r+.14);for(let i=0;i<12;i++){const a=2*PI*i/12,b=2*PI*(i+1)/12;Z.tri(at(t+cos(a)*(r+.3),k.tetto+.6,-.2+sin(a)*(r+.3)),at(t+cos(b)*(r+.3),k.tetto+.6,-.2+sin(b)*(r+.3)),at(t,k.tetto+2.6,-.2),'rame');Z.tri(at(t+cos(a)*r,k.gh,-.2+sin(a)*r),at(t+cos(b)*r,k.gh,-.2+sin(b)*r),at(t,k.gh-1.2,-.2),'pietra')}}
function spigolo(P,k){for(const t of[0,k.len])P.box('pietra',t-.38,t+.38,-.1,4.2,-.38,.07)}
function dentelli(P,k){for(let t=.2;t<k.len;t+=.55)P.box('bianco',t,t+.28,k.tetto-.5,k.tetto-.22,0,.32)}
function servi(P,k){const y=k.gh,o=-4.6+.02;for(let j=0;j<k.n;j++){P.box('ferro',j*k.bw+.2,(j+1)*k.bw-.2,y-2.75,y-2.69,-.3,-.24)} // tiranti
 for(let t=.4,i=0;t<k.len-.7;t+=.95,i++){P.arcuato('mrosso',t+.4,.62,k.tetto-1.5,k.tetto-1.0,.31,o+.12);P.arcuato('scuro',t+.4,.40,k.tetto-1.5,k.tetto-1.05,.2,o+.16)}
 const c=k.c(7),q=y+6;P.tondo('conci',c,q,1.55,o+.10,20);P.tondo('scuro',c,q,1.15,o+.14,20);for(let j=0;j<=k.n;j+=2)P.box('mrosso',max(0,j*k.bw-.4),min(k.len,j*k.bw+.4),y+.6,k.tetto-.2,o-.1,o+.35)}
function banca(P,k){const y=k.gh;for(let f=0;f<3;f++)P.rect('vetrata',.3,k.len-.3,y+f*3.1+.5,y+f*3.1+2.7,.05);for(let t=.1;t<k.len;t+=1.0)P.box('calcestruzzo',t-.17,t+.17,y,k.tetto,0,.62);const c=k.c(0)+(k.rev?1:-1)*k.bw/2*-1;P.tondo('bancaditalia',c,3.4,1.55,.32,26);P.tondo('ruggine',c,3.4,1.68,.28,26);const g=k.c(1);P.rect('rossoscuro',g-1.6,g+1.6,0,3.5,-1.0);for(let i=-4;i<=4;i++)P.box('nero',g+i*.38-.03,g+i*.38+.03,0,3.5,-1.0,-.94)}
function condominio(){return {w:'mrosso',passo:3.4,nudo:1,cg:'cemento',gronda:.3,g:liscio(3.6,['vetrata','-','negozio','vetrata'],{w:'lastre'}),p:[0,1,2,3].map(i=>al(3.05,['moderna','porta','moderna'],{cor:'bianco',fascia:'cemento',balt:1,balc:[B(1,2,'griglia',{m:.3,d:1.15}),B(5,6,'griglia',{m:.3,d:1.15})]}))}}
export function padiglione(){return {w:'mbruno',passo:4.4,cg:'pietra',gronda:.7,spigoli:'conci',nudo:1,g:liscio(1.6,['-'],{w:'conci'}),p:[al(5.2,'arcogrande',{cor:'bianco',fascia:'conci'}),al(4.4,'arcogrande',{cor:'bianco'})]}}
const MUSME={w:'bianco',passo:2.5,nudo:1,gronda:.08,cg:'bianco',g:{t:'pilotis',h:4.6,fw:'vetrata',pil:1,r:.42},p:[al(3.6,['nera','-','nera','nera','-'],{cor:null,fascia:0,sfasa:1}),al(3.4,['-','nera','nera','-','nera'],{cor:null,fascia:0,sfasa:1}),al(3.2,['nera','nera','-','nera'],{cor:null,fascia:0,sfasa:1})]}
const CASA88={w:'mattonerosa',passo:2.6,per:'verde',lampione:1,g:portico(3.9,'tondo','pilastro'),p:[al(3.3),al(2.9,'media')]}
const CUNEO={w:'avorio',passo:3.2,per:'verdegrigio',gronda:.7,g:liscio(4.6,['nmoda'],{w:'pietrascura'}),p:[al(3.6,'porta',{balc:[B(1,1)]}),al(3.5),al(3.3),al(2.9,'media')],extra:bovindo}
const SUPILASTRI={w:'crema',passo:3,nudo:1,cg:'cemento',gronda:.25,lampione:0,g:{t:'pilotis',h:3.3,pil:4,fw:'crema',r:.3,d:3.4},p:[al(3,'moderna',{cor:'cemento'}),al(3,'moderna',{cor:'cemento'})]}
// Via del Santo a meta': palazzi di pietra, niente portici
const PIETRA=[{w:'avorio',passo:3.5,per:null,spigoli:'conci',gronda:.6,lampione:0,g:liscio(4.8,['grata','grata','portone','grata','grata'],{w:'bugnato'}),p:[al(4,'arco',{grata:'ricci',balc:[B(1,3,'ferro',{m:.2})]}),al(3.1,'alta',{per:'notte'})]},
 {w:'pietrabruna',passo:3.6,per:null,spigoli:'conci',gronda:.6,lampione:0,g:liscio(4.8,['rombi','portoneverde','rombi'],{w:'fascepietra'}),p:[al(4,'timpano'),al(3.2,'media')]},
 {w:'conci',passo:3.8,per:null,gronda:.6,lampione:0,g:liscio(4.8,['rombi','portone','rombi'],{w:'bugnatochiaro'}),p:[al(4,'timpano',{grata:'rombi'}),al(3.2,'media',{per:'notte'})]}]
function antico(){return {w:'crema',passo:5,per:null,lampione:0,g:portico(4.8,'basso','pilastro',{pm:'mrosso',am:'pietra',gh:'pietra',pw:.5}),p:[al(4.2,'trifora',{luci:5,balc:[B(1,1,'pietra',{m:2.2})]}),al(3,'arco',{cor:'pietra'})]}}
const PALAZZONE={w:'mbruno',passo:4,cg:'conci',gronda:.8,spigoli:'conci',nudo:1,g:liscio(4.8,['rombi','rombi','portone','rombi','rombi'],{w:'bugnatochiaro'}),p:[al(4.3,'alta',{bugne:1,cor:'bianco'}),al(3.9,'alta',{bugne:1,cor:'bianco'})]}
const HOTEL={w:'mgiallo',passo:3.6,cg:'cemento',gronda:.2,nudo:1,g:{t:'pilotis',h:3.8,pil:6},p:[0,1,2].map(()=>al(3.1,'moderna',{cor:'cemento',fascia:'cemento'}))}

// ---- pezzi unici -----
function tenda(scritta){return(P,k)=>{const a=.3,b=k.len-.3,y=2.95,{Z,at}=P;Z.quad(at(a,y+.75,.05),at(b,y+.75,.05),at(b,y,1.5),at(a,y,1.5),'tenda');P.rect('tenda',a,b,y-.42,y,1.5);const n=max(1,round((b-a)/5));for(let i=0;i<n;i++){const c=a+(b-a)*(i+.5)/n,w=min(4.4,(b-a)/n-.2);P.rect(scritta,c-w/2,c+w/2,y-.5,y+.12,1.53)}}}
function tende(P,k){for(let j=0;j<k.n;j++){const c=(j+.5)*k.bw,w=min(2.7,k.bw-.5),{Z,at}=P;Z.quad(at(c-w/2,3.5,.08),at(c+w/2,3.5,.08),at(c+w/2,2.75,1.15),at(c-w/2,2.75,1.15),'tenda');P.rect('tenda',c-w/2,c+w/2,2.5,2.75,1.15)}}
function nane(P,k){P.box('verdone',0,k.len,3.05,3.95,0,.14);const w=min(k.len-.2,4.6);P.rect('nane',k.len/2-w/2,k.len/2+w/2,3.1,3.9,.17)
 const t=k.rev?k.len-.15:.15,{Z,at}=P,o=1.0,y=4.75;P.box('ferro',t-.03,t+.03,y-.04,y+.04,0,o)
 for(const s of[-.05,.05])for(let i=0;i<14;i++){const a=2*PI*i/14,b=2*PI*(i+1)/14,r=.55;Z.tri(at(t+s,y,o),at(t+s,y+sin(a)*r,o+cos(a)*r),at(t+s,y+sin(b)*r,o+cos(b)*r),'verdone');Z.tri(at(t+s*1.3,y,o),at(t+s*1.3,y+sin(a)*r*.62,o+cos(a)*r*.62),at(t+s*1.3,y+sin(b)*r*.62,o+cos(b)*r*.62),'giallo')}}
function barocca(P,k){const {Z,at}=P,L=k.len,y=k.tetto;for(const t of[.08,.3,.7,.92])for(const [a,b]of[[.2,5.7],[6.3,10.6]])P.colonna('bianco',L*t,.35,a,b,.3,10);P.box('bianco',0,L,5.7,6.2,0,.75);P.box('bianco',0,L,10.6,11.1,0,.75);Z.tri(at(-.2,y+.1,.5),at(L+.2,y+.1,.5),at(L/2,y+2.6,.5),'bianco');P.tondo('vetro',L/2,y+.9,.5,.56)}
function campaniletto(P,k){const t=k.rev?k.len-3:3,o=-3.4,y=k.tetto;P.box('conci',t-1.1,t+1.1,y-1,y+4.6,o-1.1,o+1.1);P.box('bianco',t-1.3,t+1.3,y+4.6,y+4.9,o-1.3,o+1.3);for(const z of[1.12])P.arcuato('scuro',t,1,y+1.8,y+3.2,.5,o+z);const {Z,at}=P,Q=[[-1.3,-1.3],[1.3,-1.3],[1.3,1.3],[-1.3,1.3]];Q.forEach((q,i)=>{const r=Q[(i+1)%4];Z.tri(at(t+q[0],y+4.9,o+q[1]),at(t+r[0],y+4.9,o+r[1]),at(t,y+6.6,o),'coppi')})}
function loggia(P,k){const y=k.gh+.1,q=k.bw/2;P.rect('scuro',.3,k.len-.3,y+.9,y+3.2,.04);for(let j=0;j<k.n*2;j++){const c=(j+.5)*q;P.ghiera('mchiaro',c,q*.8,y+2.3,q*.4,.16,.26);P.colonna('bianco',j*q+.02,.18,y+.9,y+2.35,.1,7)}P.colonna('bianco',k.len-.05,.18,y+.9,y+2.35,.1,7);P.box('mchiaro',0,k.len,y+.7,y+.92,0,.32)}

// ---- regole della via per chi non ha scheda. [da,a,lato(0=tutti),campi] -----
const ZONE={3:[[0,75,1,{col:['crema','ocra','paglia','avorio'],alto:.7}],[139,205,0,{col:['crema','paglia','avorio'],alto:.8}],[205,285,0,{col:['pesca','crema','nocciola','paglia']}],[350,446,1,{col:['pesca','rosaocra','nocciola']}],[350,446,-1,{col:['grigio','pietrabruna','crema']}],[446,482,-1,{senza:1,col:['nocciola']}],[446,482,1,{alto:1,col:['crema','bianco']}],[482,600,-1,{alto:.8,col:['rosaocra','rosa','crema']}],[482,600,1,{alto:.8,col:['bianco','crema','grigio','avorio']}],[600,650,-1,{pal:[1]}],[600,760,0,{col:['bianco','crema','crema']}],[760,880,-1,{col:['rosa','rosaocra','crema']}],[760,880,1,{senza:1,col:['paglia','avorio','crema']}],[880,955,0,{col:['crema','avorio']}]],2:[
 [657,840,0,{alto:.75}],
 [150,335,-1,{pal:[0]}],[150,335,1,{pal:[1,2,1]}],[380,447,1,{senza:1,bot:1,col:['crema','paglia','avorio']}],
 [900,1050,0,{senza:.7}],[1140,1385,0,{senza:1,col:['mrosso','crema','bianco']}],
 [1385,1425,0,{col:['arancio','corallo','crema','rosa']}],
 [1649,1760,-1,{senza:1,col:['crema','giallo','bianco','paglia']}],[1649,1800,1,{col:['crema','paglia','crema','pesca']}]],1:[[380,700,1,{senza:.9,col:['crema','grigio','bianco','paglia']}],[560,1090,1,{senza:.8,col:['bianco','crema','giallo','rosa','arancio','crema','paglia']}],[560,1090,-1,{col:['bianco','crema','giallo','rosa','paglia']}],[1090,1140,0,{senza:.3}]]}
const TINTE=['crema','ocra','pesca','rosa','rosso','giallo','paglia','crema','bianco','mattonerosa','terracotta','avorio']
export function schede(variant){
 const zone=ZONE[variant]||[]
 return(b,s,lato,rnd)=>{
  if(SCHEDE[b[0]])return SCHEDE[b[0]]
  const z=zone.find(z=>s>=z[0]&&s<=z[1]&&(!z[2]||z[2]===lato))?.[3]||{},pick=a=>a[floor(rnd()*a.length)],w=z.pal?0:pick(z.col||TINTE),per=pick(['verde','verde','verdegrigio','marrone','verde','grigia']),passo=2.8+rnd()*1.3
  if(z.pal)return PIETRA[z.pal[b[0]%z.pal.length]]
  const senza=rnd()<(z.senza||0),h=3.6+rnd()*.8,g=senza&&z.bot?liscio(4.2,['negozio','nmoda','portoncino'],{w:'giallo'}):senza?liscio(h,pick([['grata','legno','grata'],['grata','portone','grata'],['negozio','portoncino','grata']]),rnd()<.4?{zoc:'bugnato',zh:1}:{}):portico(h,rnd()<.38?'basso':'tondo',rnd()<.35?'colonna':'pilastro',rnd()<.25&&w!=='rosso'?{am:'mrosso',gh:'mrosso'}:{})
  const p=[al(3.1+rnd()*.5,rnd()<.16?'arco':'alta',rnd()<.35?{balc:[B(floor(rnd()*3))]}:{}),al(2.7+rnd()*.4,'media')];if(b[1]>16||rnd()<(z.alto||.18))p.push(al(rnd()<.5?2.5:1.3,rnd()<.5?'quadra':'piccola'));if(rnd()<.1&&p.length>2)p.pop()
  if(p.at(-1).f==='piccola')p.at(-1).h=1.3;if(p.at(-1).f==='quadra')p.at(-1).h=2.5
  return {w,per,passo,g,p,gronda:.35+rnd()*.3}}
}

// ---- cose che non sono case: chiesa, muri, alberi. T: {build,pose,box,cyl,oval,group,world,stoneMat,leafMats,...} -----
export function arreda(variant,k){variant===2?santaSofia(k):variant===1?viaRoma(k):variant===3&&casa(k.facciate,[[17,-931],[17,-901],[35,-899],[35,-930]],MUNICIPIO)}
let nuovoId=7000001
const quinte=({facciate,pose,free})=>(s0,s1,lato,off,prof,sp)=>{const A=(s,o)=>{const p=pose(s,lato*(pose(s).w+o));return [p.x,p.z]},m=(s0+s1)/2,c=pose(m,lato*(pose(m).w+off+prof/2));if(!sp.forza&&!free(c.x,c.z,min(prof,s1-s0)*.42))return false;const a=A(s0,off),b=A(s1,off),nx=-(b[1]-a[1]),nz=b[0]-a[0],l=hypot(nx,nz),g=[lato*nx/l*prof,lato*nz/l*prof];return casa(facciate,[a,b,[b[0]+g[0],b[1]+g[1]],[a[0]+g[0],a[1]+g[1]]],sp)}
function casa(facciate,q,sp){let poly=[...q,q[0]];const ar=poly.reduce((t,[x,z],i)=>i?t+x*poly[i-1][1]-z*poly[i-1][0]:0,0);if(ar<0)poly=poly.reverse();SCHEDE[nuovoId]=sp;facciate.casa([nuovoId++,10,poly]);return true}
const BO={w:'pietrabruna',passo:4.2,per:null,cg:'conci',gronda:.8,spigoli:'conci',nudo:1,g:liscio(6,['portone','rombi','rombi','portone','rombi'],{w:'bugnato'}),p:[al(4.6,'timpano',{w:'fascepietra',balc:[B(0,1,'pietra',{m:.4}),B(5,6,'pietra',{m:.6})]}),al(3.8,'alta',{w:'pietrabruna'}),al(1.5,'piccola')]}
const MODERNO={w:'bianco',passo:3.2,nudo:1,cg:'cemento',gronda:.3,g:liscio(4.2,['vetrata'],{w:'nero'}),p:[al(3.8,'striscia',{w:'marmorosa',cor:null}),al(3,'moderna',{balc:[B(0,99,'sbarre',{m:0})]}),al(3,'moderna'),al(3,'moderna')]}
const BIANCO={w:'bianco',passo:3.6,per:'verdegrigio',g:portico(4.6,'tondo','pilastro',{pm:'bugnatochiaro',am:'bugnatochiaro'}),p:[al(3.8,'timpano'),al(3.2,'media')]}
function viaRoma(k){const {facciate,pose,free,verde}=k,quinta=quinte(k)
 // Canton del Gallo: la mappa finisce qui, i tre palazzi oltre l'incrocio vengono dagli appunti
 casa(facciate,[[8,-893],[53,-899],[57,-922],[12,-916]],MODERNO);quinta(1080,1131,-1,2.2,24,BO);casa(facciate,[[69,-889],[87,-883],[95,-906],[76,-913]],BO);casa(facciate,[[77,-914],[94,-908],[101,-934],[84,-940]],BIANCO);casa(facciate,[[52,-958],[98,-950],[102,-972],[56,-980]],BIANCO);casa(facciate,[[36,-926],[60,-929],[58,-952],[34,-949]],BIANCO)
 // Canton del Gallo, a sinistra: colonne tonde e tozze di pietra chiara, soffitto piatto, fondo scuro perche' si leggano
 quinta(1034.5,1050,-1,1.3,10,{forza:1,w:'bianco',passo:3.1,per:'verde',lampione:0,g:portico(4.5,'architrave','colonna',{cm:'pietratonda',rc:.4,fw:'pietrascura',int:['negozio','nmoda'],sopra:1.05,d:3.2}),p:[al(3.4,'alta',{balc:[B(1),B(3)]}),al(3,'media')]})
 // cuneo del ponte: stretto e alto, col bovindo sullo spigolo; di fianco una casa piu' bassa
 quinta(704.5,716,1,1.4,13,CUNEO);quinta(716.6,736,1,1.4,12,{w:'avorio',passo:3.4,per:'verde',g:liscio(4.4,['nmoda'],{w:'pietrascura'}),p:[al(3.4,'alta',{balc:[B(2)]}),al(3,'media')]})
 // tavolini e ombrelloni dove il marciapiede e' largo
 for(let s=640,i=0;s<1060;s+=7)for(const l of[-1,1]){const p=pose(s,l*(pose(s).w+2.1));if(free(p.x,p.z,1.15)&&(s<665||s>722)&&!(l<0&&s>795&&s<878))verde.tavoli(p.x,p.z,i++)}
}
const CH=[634.5,-961.5,1.36] // centro della facciata e ingrandimento
function santaSofia({facciate,pose,world,city,verde,free,group}){
 const Q=facciate.zuppa(),{Z}={Z:Q[0]}
 const strada=(s0,s1,lato,off)=>{const a=pose(s0,lato*(pose(s0).w+off)),b=pose(s1,lato*(pose(s1).w+off)),l=hypot(b.x-a.x,b.z-a.z);let tx=(b.x-a.x)/l,tz=(b.z-a.z)/l,p=[a.x,a.z];if(lato>0){p=[b.x,b.z];tx=-tx;tz=-tz}return [penna(Q[0],Q[1],p,tx,tz),l]}
 // CHIESA DI SANTA SOFIA: facciata di soli mattoni chiari verso chi arriva
 {{const q=facciate.zuppa(),Z=q[0],P=penna(q[0],q[1],[0,0],.68,.733),W=23,m=W/2,N=10.4,x0=m-N/2,x1=m+N/2,HW=8.8,HC=15.2,HP=19.8,M='mchiaro',D=-17,at=P.at
  P.muro(M,0,x0,-.2,HW,0,3,3);P.muro(M,x1,W,-.2,HW,0,3,3);P.muro(M,x0,x1,-.2,HC,.5,3,3);for(const t of[x0,x1])Z.quad(at(t,-.2,.5),at(t,-.2,D),at(t,HC,D),at(t,HC,.5),M)
  for(let i=0;i<6;i++){const a=x0+N*i/6,b=x0+N*(i+1)/6,h=t=>HC+(HP-HC)*(1-abs(t-m)/(N/2));Z.quad(at(a,HC,.5),at(b,HC,.5),at(b,h(b),.5),at(a,h(a),.5),M)}
  // ali a spiovente
  for(const [a,b,ya,yb]of[[0,x0,HW-1.6,HW+1.6],[x1,W,HW+1.6,HW-1.6]]){Z.quad(at(a,HW-2,.01),at(b,HW-2,.01),at(b,yb,.01),at(a,ya,.01),M);Z.quad(at(a,ya,.35),at(b,yb,.35),at(b,yb,D),at(a,ya,D),'coppi')}
  for(const [a,b]of[[x0-.4,m],[m,x1+.4]]){const h=t=>HC+(HP-HC)*(1-abs(t-m)/(N/2))+.12;Z.quad(at(a,h(a),1),at(b,h(b),1),at(b,h(b),D),at(a,h(a),D),'coppi')}
  for(const t of[0,W])Z.quad(at(t,-.2,0),at(t,-.2,D),at(t,HW-1.6,D),at(t,HW-1.6,0),M)
  // nicchie cieche e archetti su piu' file
  const nic=(c,w,y0,h,o)=>{P.arcuato('mbruno',c,w,y0,y0+h,w/2,o+.03);P.ghiera('mrosso',c,w,y0+h,w/2,.2,o+.14);for(const s of[-1,1])P.box(M,c+s*(w/2+.1)-.1,c+s*(w/2+.1)+.1,y0,y0+h,o,o+.12)}
  for(let i=0;i<5;i++)if(i!==2)nic(x0+N*(i+.5)/5,1.35,1,3.6,.5)
  for(let i=0;i<5;i++)if(i!==2)nic(x0+N*(i+.5)/5,1.15,6.6,1.9,.5);for(let i=0;i<9;i++)nic(x0+N*(i+.5)/9,.72,11.2,1.1,.5)
  for(const [a,b]of[[0,x0],[x1,W]]){for(let i=0;i<3;i++)nic(a+(b-a)*(i+.5)/3,1.25,.9,3,0)}
  // finestra tonda al centro, un'altra nell'ala destra, portale piccolo e scuro
  const occhio=(c,y,r,o)=>{P.tondo('mrosso',c,y,r+.32,o+.05);P.tondo('scuro',c,y,r,o+.1)};occhio(m,8.6,1.15,.5);const dx=x1+(W-x1)/2;occhio(dx,5.9,.6,.02)
  P.arcuato('mrosso',m,2.7,0,2.7,1.35,.58);P.arcuato('scuro',m,1.8,0,2.6,.9,.66);P.box('pietra',m-1.6,m+1.6,-.1,.16,.5,1.6)
  P.box('mrosso',x0,x1,5.6,5.85,.5,.72);P.box('mrosso',x0,x1,10.3,10.55,.5,.72)
  // sagrato e paracarri
  P.Z.quad(at(-2,.03,0),at(W+2,.03,0),at(W+2,.03,9),at(-2,.03,9),'marciapiede');for(let i=0;i<9;i++)P.colonna('pietra',-1.5+i*(W+3)/8,9,0,.85,.2,8,.13)
  const g=group(world,CH[0]-.68*W*CH[2]/2,0,CH[1]-.733*W*CH[2]/2);g.scale.setScalar(CH[2]);facciate.posa(q,g)
 }}
 // muri di giardino chiari con la siepe sopra, solo dove non c'e' gia' una casa
 const muro=(s0,s1,lato,o)=>{for(let s=s0;s<s1;s+=4){const e=pose(s+2,lato*(pose(s+2).w+o.off+1.5));if(!free(e.x,e.z,1.5))continue;const [P,l]=strada(s,s+4.05,lato,o.off);P.rect(o.w,0,l,-.2,o.h,0);P.box(o.cap||'pietra',0,l,o.h,o.h+.16,-.3,.1);if(o.siepe)P.box(floor(s/4)%2?'siepe':'siepe2',0,l,o.h,o.h+o.siepe,-1.1,-.15)}}
 muro(912,966,-1,{off:1.7,w:'avorio',h:1.5,siepe:.9});muro(913,953,1,{off:1.7,w:'avorio',h:2.9});muro(976,1026,-1,{off:1.7,w:'pietra',h:.5,siepe:1.5})
 for(let s=976;s<1024;s+=4){const [P,l]=strada(s,s+4,-1,1.6),e=pose(s+2,-(pose(s+2).w+3));if(free(e.x,e.z,1))P.ferro('cancellata',0,l,.5,2.7,.12)}
 muro(1180,1384,1,{off:1.7,w:'mrosso',h:3.3,cap:'pietra'})
 muro(1284,1310,-1,{off:1.7,w:'conci',h:1})
 // ospedale: i padiglioni e i palazzi che la mappa non ha vicino alla strada
 const quinta=quinte({facciate,pose,free})
 quinta(504,532,1,.9,15,MUSME);quinta(891,900.5,1,1.5,10,CASA88);quinta(901,911.5,1,1.6,9,SUPILASTRI)
 quinta(1284,1310,-1,7,12,padiglione());quinta(1316,1346,-1,3.2,13,PALAZZONE);quinta(1312,1340,1,4,12,HOTEL)
 // verde: cipresso davanti alla chiesa, alberi alti, palma della villa, grande cedro di via Cesarotti
 const lungo=(s,l,o,f)=>{const p=pose(s,l*(pose(s).w+o));verde[f](p.x,p.z)}
 lungo(918,-1,6.5,'albero');for(const s of[926,937,948])lungo(s,1,5+(s%3),'albero');lungo(934,-1,9,'tasso');verde.albero(651,-938)
 lungo(980,-1,5.5,'palma');lungo(991,-1,7,'cedro');lungo(1003,-1,6,'cedro');lungo(1014,-1,8,'albero')
 {const p=pose(1712,-(pose(1712).w+3.2));if(free(p.x,p.z,1))verde.cedro(p.x,p.z)}
 facciate.posa(Q)
}
