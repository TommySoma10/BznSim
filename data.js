'use strict';
/* ===== DATI: paesi, compagnie, carburanti, componenti, greggi ===== */
// vat, eP/eD = accise benzina/gasolio €/L (indicative), lm = logistica+margine rete €/L, ci = indice traffico,
// ds = quota gasolio, lpg/cng = quote, vol = consumo giornaliero carburanti stradali (milioni di L), pi = indice prezzi immobili/costi
const C={};
(function(){
const raw=`IT|Italia|.22|.73|.68|.15|1.15|.50|.09|.04|110|1.0|Milano,45.4642,9.19;Roma,41.9028,12.4964;Napoli,40.8518,14.2681
FR|Francia|.20|.68|.61|.15|1.10|.62|.01|.00|120|1.05|Parigi,48.8566,2.3522;Lione,45.764,4.8357;Marsiglia,43.2965,5.3698
DE|Germania|.19|.655|.47|.15|1.20|.50|.02|.01|180|1.1|Berlino,52.52,13.405;Monaco,48.1351,11.582;Francoforte,50.1109,8.6821
ES|Spagna|.21|.47|.38|.13|1.10|.62|.01|.00|100|.85|Madrid,40.4168,-3.7038;Barcellona,41.3874,2.1686;Siviglia,37.3891,-5.9845
PT|Portogallo|.23|.53|.39|.13|.90|.60|.01|.00|22|.7|Lisbona,38.7223,-9.1393;Porto,41.1579,-8.6291;Faro,37.0194,-7.9304
GB|Regno Unito|.20|.62|.62|.14|1.15|.42|.01|.00|130|1.1|Londra,51.5074,-0.1278;Manchester,53.4808,-2.2426;Edimburgo,55.9533,-3.1883
IE|Irlanda|.23|.66|.56|.15|.80|.55|.00|.00|14|1.1|Dublino,53.3498,-6.2603;Cork,51.8985,-8.4756;Galway,53.2707,-9.0568
NL|Paesi Bassi|.21|.83|.55|.16|1.05|.38|.06|.01|38|1.1|Amsterdam,52.3676,4.9041;Rotterdam,51.9244,4.4777;Utrecht,52.0907,5.1214
BE|Belgio|.21|.66|.60|.15|1.00|.65|.01|.00|28|1.0|Bruxelles,50.8503,4.3517;Anversa,51.2194,4.4025;Liegi,50.6326,5.5797
LU|Lussemburgo|.17|.55|.45|.13|.95|.65|.00|.00|5|1.2|Lussemburgo,49.6116,6.1319;Esch-sur-Alzette,49.4958,5.9806;Ettelbruck,49.847,6.1
CH|Svizzera|.081|.73|.76|.16|1.00|.50|.00|.00|20|1.4|Zurigo,47.3769,8.5417;Ginevra,46.2044,6.1432;Lugano,46.0037,8.9511
AT|Austria|.20|.51|.46|.15|1.00|.60|.00|.00|24|1.0|Vienna,48.2082,16.3738;Salisburgo,47.8095,13.055;Innsbruck,47.2692,11.4041
PL|Polonia|.23|.50|.44|.12|1.10|.45|.11|.00|70|.6|Varsavia,52.2297,21.0122;Cracovia,50.0647,19.945;Danzica,54.352,18.6466
CZ|Cechia|.21|.53|.46|.12|1.00|.52|.02|.01|22|.65|Praga,50.0755,14.4378;Brno,49.1951,16.6068;Ostrava,49.8209,18.2625
SK|Slovacchia|.23|.51|.41|.12|.90|.55|.04|.01|8|.6|Bratislava,48.1486,17.1077;Kosice,48.7164,21.2611;Zilina,49.2231,18.7394
HU|Ungheria|.27|.50|.46|.12|.85|.55|.04|.01|17|.55|Budapest,47.4979,19.0402;Debrecen,47.5316,21.6273;Szeged,46.253,20.1414
SI|Slovenia|.22|.55|.50|.13|1.00|.60|.01|.00|5|.8|Lubiana,46.0569,14.5058;Maribor,46.5547,15.6459;Capodistria,45.5481,13.7302
HR|Croazia|.25|.48|.44|.13|.90|.58|.02|.00|8|.7|Zagabria,45.815,15.9819;Spalato,43.5081,16.4402;Fiume,45.3271,14.4422
RS|Serbia|.20|.45|.40|.11|.80|.60|.03|.00|10|.5|Belgrado,44.7866,20.4489;Novi Sad,45.2671,19.8335;Nis,43.3209,21.8958
BA|Bosnia ed Erzegovina|.17|.30|.28|.11|.65|.65|.07|.00|4|.45|Sarajevo,43.8563,18.4131;Banja Luka,44.7722,17.191;Mostar,43.3438,17.8078
ME|Montenegro|.21|.45|.36|.11|.70|.60|.03|.00|1|.5|Podgorica,42.4304,19.2594;Budva,42.2864,18.84;Niksic,42.773,18.9445
AL|Albania|.20|.43|.42|.10|.60|.65|.04|.00|3|.4|Tirana,41.3275,19.8187;Durazzo,41.3246,19.4565;Valona,40.4661,19.4914
MK|Macedonia del Nord|.18|.44|.35|.10|.60|.60|.05|.00|2|.4|Skopje,41.9981,21.4254;Bitola,41.0297,21.3292;Ohrid,41.1231,20.8016
GR|Grecia|.24|.70|.41|.14|.95|.40|.04|.00|17|.75|Atene,37.9838,23.7275;Salonicco,40.6401,22.9444;Patrasso,38.2466,21.7346;Heraklion (Creta),35.3387,25.1442;Rodi,36.4341,28.2176;Corfù,39.6243,19.9217;Larissa,39.639,22.4191;Chania (Creta),35.5138,24.018;Argostoli (Cefalonia),38.1754,20.489;Volos,39.3666,22.9507;Ioannina,39.665,20.8537
BG|Bulgaria|.20|.36|.33|.11|.75|.55|.12|.03|11|.45|Sofia,42.6977,23.3219;Plovdiv,42.1354,24.7453;Varna,43.2141,27.9147
RO|Romania|.19|.45|.40|.11|.80|.62|.08|.00|22|.5|Bucarest,44.4268,26.1025;Cluj-Napoca,46.7712,23.6236;Costanza,44.1598,28.6348
MD|Moldavia|.20|.30|.28|.10|.50|.60|.05|.00|3|.35|Chisinau,47.0105,28.8638;Balti,47.7617,27.9289;Cahul,45.9042,28.1944
DK|Danimarca|.25|.72|.55|.17|1.00|.45|.00|.00|15|1.2|Copenaghen,55.6761,12.5683;Aarhus,56.1629,10.2039;Odense,55.4038,10.4024
SE|Svezia|.25|.65|.50|.17|1.00|.55|.00|.00|25|1.1|Stoccolma,59.3293,18.0686;Goteborg,57.7089,11.9746;Malmo,55.605,13.0038
NO|Norvegia|.25|.88|.62|.19|.95|.50|.00|.00|14|1.3|Oslo,59.9139,10.7522;Bergen,60.3913,5.3221;Trondheim,63.4305,10.3951
FI|Finlandia|.255|.79|.55|.17|1.00|.55|.00|.00|14|1.1|Helsinki,60.1699,24.9384;Tampere,61.4978,23.761;Oulu,65.0121,25.4651
IS|Islanda|.24|.70|.60|.19|1.00|.55|.00|.00|1.2|1.3|Reykjavik,64.1466,-21.9426;Akureyri,65.6885,-18.1262;Selfoss,63.9331,-21.0029
EE|Estonia|.24|.56|.52|.13|.90|.55|.01|.00|3|.6|Tallinn,59.437,24.7536;Tartu,58.378,26.729;Parnu,58.3859,24.4971
LV|Lettonia|.21|.51|.42|.13|.85|.60|.02|.00|3|.55|Riga,56.9496,24.1052;Daugavpils,55.8747,26.5362;Liepaja,56.5047,21.0108
LT|Lituania|.21|.47|.37|.12|.85|.62|.06|.00|6|.55|Vilnius,54.6872,25.2797;Kaunas,54.8985,23.9036;Klaipeda,55.7033,21.1443
MT|Malta|.18|.55|.45|.14|.80|.40|.00|.00|1|.9|La Valletta,35.8989,14.5146;Sliema,35.9122,14.5035;Mosta,35.9097,14.4256
CY|Cipro|.19|.43|.40|.14|.90|.45|.00|.00|2|.8|Nicosia,35.1856,33.3823;Limassol,34.6786,33.0413;Larnaca,34.9229,33.6233
TR|Turchia|.20|.78|.72|.12|.95|.55|.18|.00|80|.55|Istanbul,41.0082,28.9784;Ankara,39.9334,32.8597;Smirne,38.4237,27.1428
UA|Ucraina|.20|.30|.30|.10|.60|.55|.20|.00|25|.35|Kiev,50.4501,30.5234;Leopoli,49.8397,24.0297;Odessa,46.4825,30.7233`;
for(const ln of raw.split('\n')){const p=ln.split('|');C[p[0]]={code:p[0],n:p[1],vat:+p[2],eP:+p[3],eD:+p[4],lm:+p[5],ci:+p[6],ds:+p[7],lpg:+p[8],cng:+p[9],vol:+p[10],pi:+p[11],
 cities:p[12].split(';').map(s=>{const a=s.split(',');return {n:a[0],lat:+a[1],lng:+a[2]}})};}
})();

// Compagnie: id|nome|colore|colore2|attrazione|ricarico €/L|premium benzina|premium diesel|paesi
const BR={};
(function(){
const raw=`eni|Eni|#ffd200|#1a1a1a|1.07|.035|Blu Super+|Blu Diesel+|IT,CH,AT,DE,FR,SI,SK,CZ,HU
ip|IP|#e4002b|#1e3a8a|1.03|.030|Super 98|Diesel Premium|IT
q8|Q8|#0a3a8a|#ffcb05|1.02|.028|Q8 HiPerformance|Q8 HiPerformance Diesel|IT,BE,NL,LU,DK,SE,DE
tamoil|Tamoil|#d52b1e|#ffffff|1.00|.024|Super 98|Diesel Premium|IT,CH,DE,NL,ES,LU,AT
api|Api|#e30613|#1f4f9b|.98|.018|Super 98|Diesel Premium|IT
ego|EGO|#1e90ff|#ffd200|.96|.016|Super 98|Diesel Premium|IT
esso|Esso|#0b4ea2|#ee2e24|1.05|.032|Synergy Supreme+|Synergy Diesel|IT,FR,DE,GB,CH,BE,NL,LU,AT,IE
shell|Shell|#fbce07|#dd1d21|1.12|.042|V-Power|V-Power Diesel|*
bp|BP|#00a651|#ffd800|1.10|.040|BP Ultimate|BP Ultimate Diesel|*
total|TotalEnergies|#ed1c24|#0072bc|1.08|.038|Excellium 98|Excellium Diesel|FR,BE,NL,LU,DE,IT,ES,PT,PL,CZ,AT,GB,IE,CH
repsol|Repsol|#ff6a00|#00529b|1.06|.034|Neotech 98|Neotech Diesel e+|ES,PT,IT
moeve|Moeve (Cepsa)|#e30613|#003b71|1.03|.030|Super 98|Diesel Premium|ES,PT
galp|Galp|#f26b21|#00305e|1.04|.032|Super 98|Diesel Premium|PT,ES
prio|Prio|#00a651|#005aa9|.97|.018|Super 98|Diesel Premium|PT,ES
ballenoil|Ballenoil|#e30613|#ffd500|.93|.012|Super 98|Diesel|ES
omv|OMV|#0b3e91|#ffd500|1.06|.034|OMV MaxxMotion|OMV MaxxMotion Diesel|AT,DE,CZ,SK,HU,RO,BG,SI,RS
mol|MOL|#e30613|#009a44|1.05|.032|Evo 98|Evo Diesel|HU,SK,CZ,HR,RO,SI,RS,AT
orlen|Orlen|#e30613|#ffffff|1.04|.030|Verva 98|Verva ON|PL,CZ,DE,LT,SK
neste|Neste|#00a3e0|#ffffff|1.00|.030|Super 98|Diesel Premium|FI,EE,LV,LT,SE,DK,NL
circlek|Circle K|#ee2e24|#ffffff|1.04|.030|miles PLUS 98|miles PLUS Diesel|DK,SE,NO,FI,IE,PL,EE,LV,LT,NL,GB
st1|St1|#00a859|#ffffff|1.00|.026|Super 98|Diesel Premium|FI,SE,NO
preem|Preem|#00a651|#1d4f91|1.00|.026|Preem Evolution|Preem Evolution Diesel|SE
okq8|OKQ8|#f9a01b|#005aa9|1.01|.028|Super 98|Diesel Premium|SE,DK
unox|Uno-X|#ffd500|#e30613|.97|.020|Super 98|Diesel Premium|NO,DK
petrom|OMV Petrom|#0b3e91|#ffd500|1.05|.030|MaxxMotion|MaxxMotion Diesel|RO,MD
ina|INA|#d52b1e|#003f87|1.03|.028|Eurosuper 100|Eurodiesel BS|HR,BA
petrol|Petrol|#e30613|#ffffff|1.03|.028|Super 98|Diesel Premium|SI,HR,BA,RS,ME
aral|Aral|#0066b3|#ffffff|1.06|.034|Ultimate 102|Ultimate Diesel|DE
jet|JET|#ffcc00|#e30613|.97|.020|Super 98|Diesel Premium|DE,GB,PL,CZ,AT,LU,BE,NL
avia|AVIA|#e30613|#005aa9|.97|.018|Super 98|Diesel Premium|DE,CH,AT,FR,IT,SI,CZ,PL,NO
migrol|Migrol|#e30613|#005aa9|1.00|.028|Super 98|Diesel Premium|CH
tango|Tango|#ffd500|#e30613|.97|.020|Super 98|Diesel Premium|NL,BE
octa|Octa+|#e30613|#005aa9|.95|.016|Super 98|Diesel|BE
tesco|Tesco|#00539f|#e51636|.90|.010|Momentum 99|Diesel|GB,IE,CZ,SK,HU,PL
sains|Sainsbury's|#f06c00|#ffffff|.90|.010|Super 98|Diesel|GB
asda|Asda|#78be20|#ffffff|.89|.010|Super 98|Diesel|GB
applegreen|Applegreen|#00a651|#ffffff|1.00|.022|Super 98|Diesel Premium|IE,GB
maxol|Maxol|#e30613|#ffffff|1.00|.024|Super 98|Diesel Premium|IE
leclerc|E.Leclerc|#0072bc|#ff6600|.88|.008|Super 98|Diesel Premium|FR,ES,PT,PL,IT
carrefour|Carrefour|#004e9f|#e30613|.89|.010|Super 98|Diesel Premium|FR,ES,IT,PL,BE
intermarche|Intermarché|#e30613|#ffffff|.88|.010|Super 98|Diesel Premium|FR,PT,PL,BE
opet|Opet|#e30613|#003f87|1.03|.030|Super 98|Diesel Premium|TR
po|Petrol Ofisi|#e30613|#1f4f9b|1.04|.030|Super 98|Diesel Premium|TR
okko|OKKO|#ffd500|#1a1a1a|1.00|.028|Super 98|Diesel Premium|UA
wog|WOG|#00a651|#ffd500|1.00|.026|Super 98|Diesel Premium|UA
socar|SOCAR|#e30613|#005aa9|1.00|.026|Super 98|Diesel Premium|UA,RO,BG,GR,CH
eko|EKO|#e30613|#ffffff|1.00|.028|Super 98|Diesel Premium|GR,CY
avin|Avin|#00a651|#005aa9|.99|.026|Super 98|Diesel Premium|GR
petrolina|Petrolina|#00a651|#005aa9|1.00|.026|Super 98|Diesel Premium|CY`;
for(const ln of raw.split('\n')){const p=ln.split('|');BR[p[0]]={id:p[0],n:p[1],c:p[2],c2:p[3],pull:+p[4],mk:+p[5],pg:p[6],pd:p[7],cty:p[8]==='*'?null:p[8].split(','),real:1};}
})();
const WHITE={id:'white',n:'Pompa bianca',c:'#8896a6',c2:'#ffffff',pull:.88,mk:.010,pg:'Super 98',pd:'Diesel Premium',cty:null};
function brandsFor(cc){const r=b=>b.cty&&b.cty[0]===cc?0:b.cty?1:2;return Object.values(BR).filter(b=>!b.off&&(!b.cty||b.cty.includes(cc))).sort((a,b)=>r(a)-r(b))}

// Carburanti generici
const FU={
 b95:{id:'b95',n:'Benzina 95 (E10)',fam:'gas',u:'L',prem:0,col:'#4cd685',tier:'std',q:95},
 b98:{id:'b98',n:'Benzina 98',fam:'gas',u:'L',prem:.050,rm:.09,col:'#3cc8e8',tier:'prem',q:98},
 b100:{id:'b100',n:'Benzina 100',fam:'gas',u:'L',prem:.095,rm:.09,col:'#b46cff',tier:'prem',q:100},
 db10:{id:'db10',n:'Diesel B10',fam:'dsl',u:'L',prem:-.008,col:'#c9a227',tier:'std',q:51},
 h2:{id:'h2',n:'Idrogeno (700 bar)',fam:'h2',u:'kg',prem:5.4,col:'#2fd0d0',tier:'std'},
 d:{id:'d',n:'Diesel',fam:'dsl',u:'L',prem:0,col:'#ffb21a',tier:'std',q:51},
 dp:{id:'dp',n:'Diesel Premium',fam:'dsl',u:'L',prem:.055,rm:.08,col:'#ff7a1a',tier:'prem',q:55},
 lpg:{id:'lpg',n:'GPL',fam:'lpg',u:'L',prem:0,col:'#a98bff',tier:'std'},
 cng:{id:'cng',n:'Metano (CNG)',fam:'cng',u:'kg',prem:0,col:'#4aa8ff',tier:'std'},
 hvo:{id:'hvo',n:'HVO100',fam:'hvo',u:'L',prem:0,col:'#77e0a0',tier:'std'},
 da:{id:'da',n:'Diesel alpino',fam:'dsl',u:'L',prem:0,col:'#8fd3ff',tier:'std',q:51,cmp:'d',alp:1}
};
const GEN=Object.keys(FU).filter(k=>!FU[k].alp);

// Componenti benzina
const COMP={};
[
 ['lsr','Nafta leggera (LSR)','gas',{ron:68,rvp:70,d:660,s:5,bz:1.5,ox:0,f:.84}],
 ['isom','Isomerato','gas',{ron:88,rvp:80,d:650,s:1,bz:.1,ox:0,f:.955}],
 ['ref','Reformato','gas',{ron:98,rvp:30,d:790,s:1,bz:2.0,ox:0,f:1.02}],
 ['fcc','Benzina da FCC','gas',{ron:92,rvp:50,d:740,s:12,bz:.8,ox:0,f:.92}],
 ['alk','Alchilato','gas',{ron:95,rvp:35,d:700,s:0,bz:0,ox:0,f:1.09}],
 ['but','Butano','gas',{ron:93,rvp:350,d:580,s:0,bz:0,ox:0,f:.58}],
 ['eth','Bioetanolo','gas',{ron:109,rvp:130,d:789,s:0,bz:0,ox:.347,eth:1,fix:1}],
 ['etbe','ETBE (etere)','gas',{ron:118,rvp:28,d:742,s:0,bz:0,ox:.157,f:1.12}],
 ['mtbe','MTBE (etere)','gas',{ron:118,rvp:55,d:745,s:0,bz:0,ox:.182,f:1.05}],
 // Componenti diesel
 ['ulsd','Gasolio ULSD','dsl',{cn:52,d:835,s:8,f:.985}],
 ['lco','Light cycle oil (LCO)','dsl',{cn:24,d:905,s:120,f:.84}],
 ['kero','Cherosene','dsl',{cn:42,d:800,s:8,f:1.01}],
 ['hvo','HVO (diesel rinnovabile)','dsl',{cn:76,d:780,s:0,fix:1}],
 ['fame','Biodiesel FAME','dsl',{cn:54,d:885,s:2,fame:1,fix:1}]
].forEach(a=>{COMP[a[0]]=Object.assign({id:a[0],n:a[1],fam:a[2]},a[3])});
// Parametri aggiuntivi EN 228 / EN 590 (valori tipici di blending; mon, ar=aromatici %v/v, ol=olefine %v/v, et=etere; pah %m/m, vi=viscosità mm²/s a 40°C, fl=flash °C, cf=CFPP °C)
{const X={lsr:{mon:66,ar:1,ol:1},isom:{mon:86,ar:0,ol:0},ref:{mon:88,ar:70,ol:1},fcc:{mon:80,ar:30,ol:30},alk:{mon:93,ar:0,ol:0},but:{mon:92,ar:0,ol:0},eth:{mon:90,ar:0,ol:0},etbe:{mon:102,ar:0,ol:0,et:1},mtbe:{mon:101,ar:0,ol:0,et:1},
 ulsd:{pah:4,vi:3.0,fl:66,cf:-8},lco:{pah:35,vi:2.5,fl:60,cf:-5},kero:{pah:.5,vi:1.3,fl:40,cf:-45},hvo:{pah:0,vi:3.0,fl:80,cf:-10},fame:{pah:0,vi:4.5,fl:130,cf:-5}};
 for(const k in X)Object.assign(COMP[k],X[k])}
const COMP_GAS=Object.values(COMP).filter(c=>c.fam==='gas'), COMP_DSL=Object.values(COMP).filter(c=>c.fam==='dsl');
// Additivi: dose max ppm, costo €/L per ppm
const ADD={
 det:{n:'Detergente (pulizia iniettori e valvole)',max:600,c:.000012,fams:['gas','dsl'],w:{gas:.12,dsl:.10},ref:250},
 fm:{n:'Modificatore d\'attrito (consumi)',max:200,c:.00002,fams:['gas'],w:{gas:.04},ref:80},
 dep:{n:'Anti-depositi (camera di combustione)',max:400,c:.000014,fams:['gas'],w:{gas:.05},ref:150},
 oct:{n:'Ottanizzante (aumenta il RON)',max:3000,c:.0000045,fams:['gas'],w:{},ref:1500},
 ox:{n:'Antiossidante (stabilità allo stoccaggio)',max:300,c:.000015,fams:['gas','dsl'],w:{gas:.03,dsl:.03},ref:100},
 cor:{n:'Anticorrosione (serbatoio e pompe)',max:150,c:.000022,fams:['gas','dsl'],w:{gas:.03,dsl:.03},ref:40},
 wat:{n:'Disperdente d\'acqua (demulsionante)',max:300,c:.000011,fams:['gas','dsl'],w:{gas:.03,dsl:.04},ref:100},
 foam:{n:'Antischiuma (rifornimento pulito)',max:30,c:.00006,fams:['dsl'],w:{dsl:.03},ref:12},
 bio:{n:'Biocida (batteri e muffe nel gasolio)',max:400,c:.00002,fams:['dsl'],w:{dsl:.04},ref:200},
 ci:{n:'Miglioratore di cetano (2-EHN)',max:2500,c:.0000028,fams:['dsl'],w:{},ref:1200},
 lub:{n:'Lubrificante (protegge la pompa)',max:400,c:.00001,fams:['dsl'],w:{dsl:.10},ref:150},
 cf:{n:'Antigelo (flusso a freddo, CFPP)',max:500,c:.000008,fams:['dsl'],w:{dsl:.08},ref:200}
};
// Greggi: resa per componente
const CR={
 brent:{id:'brent',n:'Brent (Mare del Nord)',diff:0,api:38,s:.4,lead:6,y:{lsr:.06,ref:.13,fcc:.12,alk:.03,isom:.03,but:.03,kero:.09,ulsd:.30,lco:.05,fo:.16}},
 wti:{id:'wti',n:'WTI (USA)',diff:-3,api:40,s:.3,lead:16,y:{lsr:.08,ref:.15,fcc:.12,alk:.04,isom:.04,but:.03,kero:.10,ulsd:.28,lco:.04,fo:.12}},
 arab:{id:'arab',n:'Arab Light (Arabia Saudita)',diff:-2,api:33,s:1.8,lead:20,y:{lsr:.05,ref:.11,fcc:.11,alk:.02,isom:.03,but:.02,kero:.09,ulsd:.28,lco:.06,fo:.23}},
 azeri:{id:'azeri',n:'Azeri Light (Azerbaigian)',diff:1.5,api:35,s:.15,lead:9,y:{lsr:.06,ref:.14,fcc:.13,alk:.03,isom:.03,but:.03,kero:.09,ulsd:.30,lco:.05,fo:.14}},
 esider:{id:'esider',n:'Es Sider (Libia)',diff:1,api:37,s:.4,lead:5,y:{lsr:.07,ref:.14,fcc:.12,alk:.03,isom:.04,but:.03,kero:.10,ulsd:.29,lco:.04,fo:.14}},
 bonny:{id:'bonny',n:'Bonny Light (Nigeria)',diff:2,api:35,s:.14,lead:14,y:{lsr:.05,ref:.12,fcc:.11,alk:.03,isom:.03,but:.03,kero:.10,ulsd:.33,lco:.05,fo:.15}}
};

// Eventi di mercato
const EVENTS=[
 {n:'OPEC+ taglia la produzione',t:'Il cartello annuncia nuovi tagli: il Brent sale.',e:[{k:'brent',v:.08,tot:6}]},
 {n:'OPEC+ aumenta l\'offerta',t:'Più barili sul mercato: il greggio scende.',e:[{k:'brent',v:-.07,tot:6}]},
 {n:'Tensione nello stretto di Hormuz',t:'Timori per le forniture: il Brent corre e il gasolio rincara.',e:[{k:'brent',v:.12,tot:4},{k:'cd',v:.03,tot:15}]},
 {n:'Scorte USA sopra le attese',t:'Il dato settimanale frena i prezzi.',e:[{k:'brent',v:-.04,tot:3}]},
 {n:'Sciopero nelle raffinerie francesi',t:'Meno prodotto in Europa occidentale: premio locale su benzina e gasolio.',e:[{k:'bas',cc:'FR',fam:'gas',v:.04,tot:10},{k:'bas',cc:'FR',fam:'dsl',v:.06,tot:10},{k:'bas',cc:'BE',fam:'dsl',v:.03,tot:10},{k:'bas',cc:'CH',fam:'dsl',v:.03,tot:10},{k:'bas',cc:'IT',fam:'dsl',v:.02,tot:10}]},
 {n:'Ondata di freddo in Europa',t:'Il gasolio da riscaldamento sottrae prodotto ai carburanti.',e:[{k:'cd',v:.04,tot:20},{k:'dem',cc:'*',v:.05,tot:10}]},
 {n:'Esodo di massa verso le località turistiche',t:'Traffico in aumento sulle direttrici principali.',e:[{k:'dem',cc:'*',v:.12,tot:8}],only:'summer'},
 {n:'Guasto a un oleodotto',t:'Un paese resta senza rifornimenti per qualche giorno.',e:[{k:'bas',cc:'?',fam:'dsl',v:.06,tot:8},{k:'bas',cc:'?',fam:'gas',v:.05,tot:8}]},
 {n:'Fermata di una grande raffineria',t:'Le marginalità di raffinazione salgono.',e:[{k:'cg',v:.03,tot:12},{k:'cd',v:.03,tot:12}]},
 {n:'Frenata economica',t:'La domanda cala e con lei i prezzi.',e:[{k:'brent',v:-.06,tot:12},{k:'dem',cc:'*',v:-.05,tot:12}]},
 {n:'Taglio temporaneo delle accise',t:'Il governo riduce le accise per un mese.',e:[{k:'exc',cc:'?',v:-.12,tot:30,fixed:1}]},
 {n:'Aumento delle accise',t:'Il governo alza le accise: il prezzo alla pompa sale.',e:[{k:'exc',cc:'?',v:.04,tot:9999,fixed:1}]},
 {n:'Guerra dei prezzi nella grande distribuzione',t:'Le catene abbassano i prezzi per attirare clienti.',e:[{k:'cmp',cc:'?',v:-.045,tot:10}]},
 {n:'Basso livello del Reno',t:'Le chiatte viaggiano semivuote: logistica più cara in Europa centrale.',e:[{k:'bas',cc:'DE',fam:'dsl',v:.04,tot:14},{k:'bas',cc:'NL',fam:'dsl',v:.03,tot:14},{k:'bas',cc:'CH',fam:'dsl',v:.04,tot:14},{k:'bas',cc:'AT',fam:'dsl',v:.03,tot:14}]},
 {n:'Nuovo incentivo ai biocarburanti',t:'Le compagnie cercano HVO e FAME: i prezzi dei componenti rinnovabili salgono.',e:[{k:'bio',cc:'*',v:.08,tot:20}]}
];
const PROF=[.08,.05,.04,.04,.06,.15,.45,.9,1,.75,.6,.65,.85,.8,.65,.65,.8,1,.95,.7,.45,.3,.2,.12];
const ROAD={
 hwy:{n:'Autostrada',base:105,cost:260000,lbl:'Area di servizio autostradale: tanto traffico, prezzi alti accettati'},
 main:{n:'Strada statale',base:78,cost:190000,lbl:'Arteria extraurbana: flusso costante'},
 urban:{n:'Città',base:88,cost:220000,lbl:'Quartiere trafficato: molta concorrenza'},
 rural:{n:'Provinciale',base:32,cost:110000,lbl:'Strada secondaria: pochi clienti ma poca concorrenza'}
};
const MESI=['gen','feb','mar','apr','mag','giu','lug','ago','set','ott','nov','dic'];
const CARCOLS=['#c0392b','#2e86de','#f1c40f','#ecf0f1','#27ae60','#8e44ad','#e67e22','#95a5a6','#16a085','#2c3e50','#d35400','#7f8c8d'];
