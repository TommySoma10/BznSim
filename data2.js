'use strict';
/* ===== DATI 2: altri marchi reali per paese (colori indicativi, non loghi ufficiali) ===== */
(function(){const raw=`kastrati|Kastrati|#e30613|#ffffff|.98|.020|Super 98|Diesel|AL
alpetrol|Alpetrol|#0b4ea2|#ffd500|.97|.020|Super 98|Diesel Premium|AL
makpetrol|Makpetrol|#e30613|#ffd500|.99|.022|Super 98|Diesel Premium|MK
okta|OKTA|#003f87|#ffd500|1.00|.024|Super 98|Diesel Premium|MK
jugopetrol|Jugopetrol|#e30613|#003f87|1.00|.024|Super 98|Diesel Premium|ME
hifa|Hifa Oil|#00a651|#ffd500|.97|.020|Super 98|Diesel Premium|BA
energopetrol|Energopetrol|#0b3e91|#ffffff|.98|.022|Super 98|Diesel Premium|BA
optima|Optima Grupa|#e30613|#ffffff|.97|.020|Super 98|Diesel|BA,ME
nis|NIS Petrol|#0b3e91|#e30613|1.01|.026|Super 98|Diesel Premium|RS,BA,BG,RO
bemol|Bemol|#e30613|#ffd500|.95|.018|Super 98|Diesel Premium|MD
tirex|Tirex Petrol|#00a651|#ffffff|.95|.018|Super 98|Diesel Premium|MD
rompetrol|Rompetrol|#00a651|#ffd500|1.01|.026|Super 98|Diesel Premium|RO,MD,BG
ekobg|EKO Bulgaria|#e30613|#ffffff|.99|.024|Super 98|Diesel Premium|BG
revoil|Revoil|#0b4ea2|#e30613|.96|.016|Super 98|Diesel Premium|GR
aegean|Aegean|#0072bc|#ffffff|1.00|.024|Super 98|Diesel Premium|GR,CY
elin|Elin|#e30613|#003f87|1.01|.026|Super 98|Diesel Premium|GR
mamidoil|Mamidoil-Jetoil|#0072bc|#ffd500|.97|.020|Super 98|Diesel Premium|GR
silkoil|Silk Oil|#e30613|#ffffff|.96|.018|Super 98|Diesel Premium|GR
kaoil|KAOIL|#00a651|#ffffff|.96|.018|Super 98|Diesel Premium|GR
coral|Coral|#e30613|#ffd500|.99|.022|Super 98|Diesel Premium|GR
dracoil|Dracoil|#0b4ea2|#ffd500|.96|.018|Super 98|Diesel|GR
cyclon|Cyclon|#e30613|#ffd500|.98|.022|Super 98|Diesel Premium|GR
enemed|Enemed|#0b4ea2|#ffffff|.97|.018|Super 98|Diesel|MT
n1|N1|#0072bc|#ffd500|1.00|.026|Super 98|Diesel Premium|IS
olis|Olís|#e30613|#003f87|1.00|.026|Super 98|Diesel Premium|IS
orkan|Orkan|#e30613|#ffd500|.97|.020|Super 98|Diesel Premium|IS
atlantsolia|Atlantsolía|#00a651|#ffffff|.95|.014|Super 98|Diesel Premium|IS
yx|YX|#e30613|#ffd500|1.00|.026|Super 98|Diesel Premium|NO
bestno|Best|#ee2e24|#ffffff|.96|.018|Super 98|Diesel Premium|NO
ingo|Ingo|#e30613|#ffffff|.96|.016|Super 98|Diesel Premium|SE
qstar|Qstar|#00a651|#ffd500|.95|.014|Super 98|Diesel Premium|SE
tanka|Tanka|#0b4ea2|#ffffff|.95|.014|Super 98|Diesel Premium|SE
dinx|Din-X|#e30613|#0b4ea2|.95|.014|Super 98|Diesel Premium|SE
f24|F24|#e30613|#ffffff|.95|.014|Super 98|Diesel Premium|DK
okdk|OK|#e30613|#ffd500|.98|.020|Super 98|Diesel Premium|DK
goon|Go'on|#00a651|#ffffff|.95|.014|Super 98|Diesel Premium|DK
teboil|Teboil|#0b4ea2|#e30613|.98|.022|Super 98|Diesel Premium|FI
abc|ABC|#00a651|#ffd500|.98|.022|Super 98|Diesel Premium|FI
seo|SEO|#e30613|#ffffff|.95|.014|Super 98|Diesel Premium|FI
viada|Viada|#e30613|#ffffff|.97|.018|Super 98|Diesel Premium|LT,LV
virsi|Virši-A|#0072bc|#ffd500|.98|.020|Super 98|Diesel Premium|LV,LT,EE
olerex|Olerex|#e30613|#0b4ea2|.97|.018|Super 98|Diesel Premium|EE,LV,LT
alexela|Alexela|#00a651|#ffffff|.97|.018|Super 98|Diesel Premium|EE
moya|Moya|#e30613|#ffffff|.95|.014|Super 98|Diesel Premium|PL
amic|Amic Energy|#0b4ea2|#ffd500|.97|.018|Super 98|Diesel Premium|PL,UA
bliska|Bliska|#e30613|#ffd500|.95|.016|Super 98|Diesel Premium|PL
benzina|Benzina|#e30613|#ffffff|1.00|.024|Super 98|Diesel Premium|CZ
eurooil|EuroOil|#0b4ea2|#e30613|.95|.014|Super 98|Diesel|CZ
robinoil|Robin Oil|#00a651|#ffd500|.94|.012|Super 98|Diesel|CZ
slovnaft|Slovnaft|#0b3e91|#e30613|1.03|.028|Super 98|Diesel Premium|SK
tifon|Tifon|#0b4ea2|#e30613|.97|.018|Super 98|Diesel Premium|HR
crodux|Crodux Derivati|#e30613|#003f87|.96|.016|Super 98|Diesel Premium|HR
turmol|Turmöl|#e30613|#ffffff|.95|.014|Super 98|Diesel|AT
avanti|Avanti|#00a651|#ffd500|.94|.012|Super 98|Diesel|AT
coopch|Coop Pronto|#e30613|#ffffff|.96|.016|Super 98|Diesel|CH
agrola|Agrola|#00a651|#ffffff|.96|.016|Super 98|Diesel|CH
hem|HEM|#ee2e24|#ffffff|.96|.016|Super 98|Diesel|DE
star|Star|#ffd500|#e30613|.96|.016|Super 98|Diesel|DE
bft|bft|#0b4ea2|#ffffff|.95|.014|Super 98|Diesel|DE
sprint|Sprint|#e30613|#ffd500|.94|.012|Super 98|Diesel|DE
classic|Classic|#0b4ea2|#e30613|.94|.012|Super 98|Diesel|DE
systemeu|Système U|#e30613|#ffffff|.88|.010|Super 98|Diesel Premium|FR
auchan|Auchan|#e30613|#ffffff|.88|.010|Super 98|Diesel Premium|FR,PT,IT,PL,HU,SK,ES
dyneff|Dyneff|#e30613|#0b4ea2|.95|.014|Super 98|Diesel Premium|FR,ES
gulf|Gulf|#ff6a00|#0072bc|1.00|.024|Super 98|Diesel Premium|GB,BE,NL,LU,IT
texaco|Texaco|#e30613|#ffffff|1.02|.028|Super 98|Diesel Premium|GB,IE,BE,NL,DE
argos|Argos|#0b4ea2|#e30613|.97|.018|Super 98|Diesel Premium|NL,BE,DE
firezone|Firezone|#e30613|#ffd500|.94|.012|Super 98|Diesel|NL
tinq|TinQ|#00a651|#ffffff|.94|.012|Super 98|Diesel|NL
cactus|Cactus Shoppi|#e30613|#ffffff|.92|.010|Super 98|Diesel|LU
murco|Murco|#e30613|#0b4ea2|.97|.016|Super 98|Diesel|GB
morrisons|Morrisons|#00a651|#ffd500|.90|.010|Super 98|Diesel|GB
mfg|MFG|#0b4ea2|#ffffff|.95|.014|Super 98|Diesel|GB
harvest|Harvest Energy|#00a651|#ffffff|.96|.014|Super 98|Diesel|GB
costco|Costco|#e31837|#0b4ea2|.86|.006|Super 98|Diesel|GB,ES,FR,IS,SE
petronor|Petronor|#00a651|#ffffff|1.00|.022|Super 98|Diesel Premium|ES
disa|DISA|#e30613|#0b4ea2|.99|.022|Super 98|Diesel|ES
plenergy|Plenergy|#ff6a00|#ffffff|.94|.012|Super 98|Diesel|ES
alcampo|Alcampo|#e30613|#ffffff|.89|.010|Super 98|Diesel|ES
eroski|Eroski|#e30613|#ffffff|.90|.010|Super 98|Diesel|ES
petroprix|Petroprix|#ffd500|#e30613|.88|.008|Super 98|Diesel|ES
bonarea|Bonàrea|#00a651|#ffffff|.90|.010|Super 98|Diesel|ES
esselunga|Esselunga|#e30613|#ffffff|.90|.010|Super 98|Diesel|IT
conad|Conad|#e30613|#ffffff|.90|.010|Super 98|Diesel|IT
costantin|Costantin|#0b4ea2|#ffd500|.95|.014|Super 98|Diesel|IT
beyfin|Beyfin|#e30613|#0b4ea2|.95|.014|Super 98|Diesel|IT
aytemiz|Aytemiz|#e30613|#ffffff|1.00|.024|Super 98|Diesel Premium|TR
alpet|Alpet|#0b4ea2|#e30613|.99|.022|Super 98|Diesel Premium|TR
kadoil|Kadoil|#e30613|#0b4ea2|.97|.020|Super 98|Diesel Premium|TR
tp|TP Petrol|#0b4ea2|#ffffff|.98|.020|Super 98|Diesel Premium|TR
upg|UPG|#00a651|#ffd500|.98|.022|Super 98|Diesel|UA
klo|KLO|#e30613|#ffd500|.98|.022|Super 98|Diesel|UA
ukrnafta|Ukrnafta|#0b3e91|#ffd500|.97|.020|Super 98|Diesel|UA
brsm|BRSM-Nafta|#e30613|#ffffff|.95|.016|Super 98|Diesel|UA`;
for(const ln of raw.split('\n')){const p=ln.split('|');if(BR[p[0]])continue;BR[p[0]]={id:p[0],n:p[1],c:p[2],c2:p[3],pull:+p[4],mk:+p[5],pg:p[6],pd:p[7],cty:p[8]==='*'?null:p[8].split(','),real:1}}
const add=(id,l)=>{const b=BR[id];if(b&&b.cty)for(const c of l)if(!b.cty.includes(c))b.cty.push(c)};
add('esso',['NO','DK','ES','PT','PL','CZ']);add('total',['LU','GR','CY','TR','RO','BG','HR','DK','SE','NO','FI']);add('eni',['ES','PL']);
add('omv',['TR','HR','BA']);add('mol',['BA','ME','MK']);add('orlen',['LV','EE']);add('petrol',['MK','BG','AL','XK']);add('ina',['ME','SI','RS']);
add('st1',['DK']);add('avia',['HU','HR','SK','RO','BG','GR','TR','LT','LV','EE']);add('tango',['LU','FR']);
add('socar',['MD','TR','MK','AL','ME']);add('eko',['BG','MK','AL','RS','ME']);
})();
