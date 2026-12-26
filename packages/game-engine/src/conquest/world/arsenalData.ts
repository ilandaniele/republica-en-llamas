import type { FieldUnitType } from './types.js';

/** Argentine regiments, squadrons and ships, each with what it carries: name|equipment. */
export const ARGENTINE_UNITS: Partial<Record<FieldUnitType, string>> = {
  infantry: `
    Regimiento de Infantería Paracaidista 14|fusil FAL
    Regimiento de Infantería Mecanizado 25|M113 y fusil FAL
    Regimiento de Infantería 1 "Patricios"|fusil FAL
    Regimiento de Infantería Mecanizado 3|VCTP y fusil FAL
    Regimiento de Infantería Mecanizado 6|M113 y fusil FAL
    Regimiento de Infantería Mecanizado 7|VCTP y fusil FAL
    Regimiento de Infantería Mecanizado 12|M113 y fusil FAL
    Regimiento de Infantería Mecanizado 24|M113 y fusil FAL
    Regimiento de Infantería de Monte 9|fusil FAL
    Regimiento de Infantería de Monte 29|fusil FAL
    Regimiento de Infantería de Monte 30|fusil FAL
    Regimiento de Infantería de Montaña 22|fusil FAL
    Regimiento de Infantería de Montaña 26|fusil FAL
    Regimiento de Infantería Paracaidista 2|fusil FAL`,
  armor: `
    Regimiento de Caballería de Tanques 8|TAM
    Regimiento de Caballería de Tanques 1|TAM
    Regimiento de Caballería de Tanques 2|TAM
    Regimiento de Caballería de Tanques 6|TAM
    Regimiento de Caballería de Tanques 7|TAM
    Regimiento de Caballería de Tanques 9|TAM
    Regimiento de Caballería de Tanques 10|TAM
    Regimiento de Caballería de Tanques 11|TAM`,
  artillery: `
    Grupo de Artillería 16|Oto Melara 105 mm
    Grupo de Artillería Blindado 1|VCA Palmaria 155 mm
    Grupo de Artillería Blindado 2|VCA Palmaria 155 mm
    Grupo de Artillería Blindado 9|VCA Palmaria 155 mm
    Grupo de Artillería 7|CITER 155 mm
    Grupo de Artillería 10|CITER 155 mm
    Grupo de Artillería de Montaña 5|Oto Melara 105 mm
    Grupo de Artillería de Monte 3|Oto Melara 105 mm
    Grupo de Artillería Paracaidista 4|Oto Melara 105 mm`,
  police: `
    Policía Federal Argentina|Bersa Thunder 9
    Policía de Seguridad Aeroportuaria|Bersa Thunder 9
    Prefectura Naval Argentina|Bersa Thunder 9
    Grupo Especial de Operaciones Federales|Bersa Thunder 9
    Agrupación Albatros|Bersa Thunder 9
    Cuerpo Guardia de Infantería|Bersa Thunder 9`,
  gendarmerie: `
    Escuadrón 45 "Salta"|fusil FAL
    Escuadrón 20 "Orán"|fusil FAL
    Escuadrón 27 "Uspallata"|fusil FAL
    Escuadrón 28 "Tunuyán"|fusil FAL
    Escuadrón 29 "Malargüe"|fusil FAL
    Escuadrón 33 "San Martín de los Andes"|fusil FAL
    Escuadrón 34 "Bariloche"|fusil FAL
    Escuadrón 35 "El Bolsón"|fusil FAL
    Escuadrón 52 "Tartagal"|fusil FAL
    Escuadrón 61 "Salvador Mazza"|fusil FAL`,
  warship: `
    ARA Almirante Brown|destructor MEKO 360
    ARA La Argentina|destructor MEKO 360
    ARA Sarandí|destructor MEKO 360
    ARA Espora|corbeta MEKO 140
    ARA Rosales|corbeta MEKO 140
    ARA Spiro|corbeta MEKO 140
    ARA Bouchard|patrullero oceánico
    ARA Piedrabuena|patrullero oceánico
    ARA Almirante Storni|patrullero oceánico
    ARA Bartolomé Cordero|patrullero oceánico`,
  submarine: `
    ARA Santa Cruz|clase TR-1700
    ARA Santa Fe|clase TR-1700
    ARA Santiago del Estero|clase TR-1700
    ARA Salta|Tipo 209
    ARA San Luis|Tipo 209`,
  drone: `
    Lipán M3|avión no tripulado del Ejército
    Vigía 2B|avión no tripulado de la Fuerza Aérea
    Guardián|avión no tripulado de la Armada
    RUAS-160|helicóptero no tripulado
    Tehuelche 320|avión no tripulado`,
};

/** Armies of the world: iso|army|rifle|tank|howitzer|warship class|submarine class|drone, `-` for none known. */
export const ARSENAL_ROWS = `
us|United States Army|M4A1|M1A2 Abrams|M109A7 Paladin|Arleigh Burke|Virginia|MQ-9 Reaper
ca|Canadian Army|C7|Leopard 2A6M|M777|Halifax|Victoria|CU-172 Blackjack
mx|Ejército Mexicano|FX-05 Xiuhcoatl|DN-XI|M101|Reformador|-|Hermes 450
gt|Ejército de Guatemala|Galil|Armadillo|M101|-|-|-
bz|Belize Defence Force|M4|-|-|-|-|-
sv|Fuerza Armada de El Salvador|M16|AML-90|M101|-|-|-
hn|Fuerzas Armadas de Honduras|M16|Scorpion|M198|Sa'ar 62|-|-
ni|Ejército de Nicaragua|AKM|T-72B1|D-30|-|-|-
cr|Fuerza Pública de Costa Rica|-|-|-|-|-|-
pa|Fuerza Pública de Panamá|-|-|-|-|-|-
cu|Fuerzas Armadas Revolucionarias|AKM|T-62|BM-21 Grad|-|Delfín|-
do|Ejército de República Dominicana|M16|-|M101|-|-|-
ht|Forces Armées d'Haïti|-|-|-|-|-|-
jm|Jamaica Defence Force|M4|Bushmaster|-|Damen Stan Patrol 4207|-|-
bs|Royal Bahamas Defence Force|M4|-|-|Damen Stan Patrol 4207|-|-
bb|Barbados Defence Force|-|-|-|Damen Stan Patrol 4207|-|-
tt|Trinidad and Tobago Defence Force|-|-|-|Damen Stan Patrol 5009|-|-
lc|Royal Saint Lucia Police Force|-|-|-|-|-|-
vc|Royal SVG Police Force|-|-|-|-|-|-
gd|Royal Grenada Police Force|-|-|-|-|-|-
ag|Antigua and Barbuda Defence Force|-|-|-|-|-|-
dm|Commonwealth of Dominica Police Force|-|-|-|-|-|-
kn|St. Kitts-Nevis Defence Force|-|-|-|-|-|-
co|Ejército Nacional de Colombia|Galil ACE|LAV III|M101|Almirante Padilla|Type 209|Hermes 900
ve|Ejército Bolivariano de Venezuela|AK-103|T-72B1|2S19 Msta-S|Mariscal Sucre|Type 209|Mohajer-6
gy|Guyana Defence Force|M16|EE-9 Cascavel|D-30|-|-|-
sr|Nationaal Leger van Suriname|-|EE-9 Cascavel|-|-|-|-
ec|Ejército Ecuatoriano|HK33|Leopard 1|M101|Esmeraldas|Type 209|Heron
pe|Ejército del Perú|Galil ACE|T-55|M109|Lupo|Type 209|-
bo|Ejército de Bolivia|FAL|SK-105|M101|-|-|-
br|Exército Brasileiro|IA2|Leopard 1A5|M109A5+|Tamandaré|Riachuelo|Hermes 900
py|Ejército Paraguayo|FAL|EE-9 Cascavel|M101|-|-|-
uy|Ejército Nacional del Uruguay|FAL|Tiran-5|M101|-|-|-
cl|Ejército de Chile|Galil ACE|Leopard 2A4|M109|Type 23|Scorpène|Hermes 900
gb|British Army|L85A3|Challenger 2|Archer|Type 45|Astute|Protector RG1
ie|Óglaigh na hÉireann|Steyr AUG|Piranha III|L118 Light Gun|Samuel Beckett|-|Orbiter
fr|Armée de Terre|HK416F|Leclerc|CAESAR|Horizon|Suffren|MQ-9 Reaper
es|Ejército de Tierra|HK G36|Leopard 2E|M109A5|Álvaro de Bazán|S-80|MQ-9 Reaper
pt|Exército Português|FN SCAR|Leopard 2A6|M109A5|Vasco da Gama|Tridente|-
de|Deutsches Heer|HK G36|Leopard 2A7|PzH 2000|Baden-Württemberg|Type 212A|Heron TP
nl|Koninklijke Landmacht|Colt C7|CV90|PzH 2000|De Zeven Provinciën|Walrus|MQ-9 Reaper
be|Composante Terre - Landcomponent|FN SCAR|Piranha IIIC|CAESAR|Karel Doorman|-|MQ-9B SkyGuardian
lu|Lëtzebuerger Arméi|HK416|Dingo 2|-|-|-|-
ch|Schweizer Armee|SG 550|Leopard 2A4|M109 KAWEST|-|-|ADS 15
at|Österreichisches Bundesheer|StG 77|Leopard 2A4|M109A5Ö|-|-|-
it|Esercito Italiano|ARX160|Ariete|PzH 2000|Bergamini|Todaro|MQ-9 Reaper
va|Guardia Svizzera Pontificia|SG 550|-|-|-|-|-
sm|Gendarmeria di San Marino|-|-|-|-|-|-
mc|Carabiniers du Prince|-|-|-|-|-|-
ad|Cos de Policia d'Andorra|-|-|-|-|-|-
mt|Armed Forces of Malta|-|-|-|P61|-|-
dk|Hæren|Colt Canada C8|Leopard 2A7|ATMOS|Iver Huitfeldt|-|-
no|Hæren|HK416|Leopard 2A4|K9 Thunder|Fridtjof Nansen|Ula|-
se|Svenska armén|AK 5|Strv 122|Archer|Visby|Gotland|-
fi|Maavoimat|RK 62|Leopard 2A6|K9 Thunder|Hamina|-|Orbiter 2B
is|Landhelgisgæsla Íslands|-|-|-|Þór|-|-
ee|Eesti Kaitsevägi|LMT R-20|CV90|K9 Thunder|Sandown|-|-
lv|Latvijas Sauszemes spēki|HK G36|CVR(T)|M109A5|Imanta|-|-
lt|Lietuvos kariuomenė|HK G36|Boxer|PzH 2000|Hunt|-|-
pl|Wojska Lądowe|FB Grot|Leopard 2PL|AHS Krab|Oliver Hazard Perry|Kilo|Bayraktar TB2
cz|Armáda České republiky|CZ Bren 2|T-72M4 CZ|DANA|-|-|Heron
sk|Ozbrojené sily SR|CZ Bren 2|T-72M1|Zuzana 2|-|-|-
hu|Magyar Honvédség|CZ Bren 2|Leopard 2A7HU|PzH 2000|-|-|-
ro|Forțele Terestre Române|PM md. 63|TR-85M1|M142 HIMARS|Type 22|-|Bayraktar TB2
bg|Suhopatni voyski|AK-74|T-72M1|2S1 Gvozdika|Wielingen|-|-
gr|Ellinikos Stratos|HK G3|Leopard 2A6 HEL|PzH 2000|Hydra|Type 214|Heron
cy|Ethniki Froura|HK G3|T-80U|Mk F3|-|-|-
si|Slovenska vojska|FN F2000|Patria AMV|TN-90|Triglav|-|-
hr|Hrvatska kopnena vojska|VHS-2|M-84|PzH 2000|Kralj|-|Bayraktar TB2
ba|Oružane snage BiH|M16|M-84|D-30|-|-|-
me|Vojska Crne Gore|-|-|D-30|Kotor|-|-
rs|Vojska Srbije|Zastava M70|M-84|Nora B-52|-|-|CH-92
mk|Armija na Severna Makedonija|-|T-72A|M-30|-|-|-
al|Forcat e Armatosura të Shqipërisë|AR-M1|-|-|-|-|Bayraktar TB2
md|Armata Națională a Moldovei|AK-74|BMD-1|BM-27 Uragan|-|-|-
ua|Sukhoputni viiska Ukrainy|AK-74|T-64BV|2S22 Bohdana|-|-|Bayraktar TB2
by|Sukhaputnyia voiski Belarusi|AK-74|T-72B3|2S19 Msta-S|-|-|-
ru|Sukhoputnye voyska Rossii|AK-12|T-90M|2S19 Msta-S|Admiral Gorshkov|Yasen|Orion
ge|Sakartvelos Tavdatsvis Dzalebi|M4|T-72|BM-21 Grad|-|-|-
am|Hayots Banak|AK-74|T-72|BM-21 Grad|-|-|-
az|Azarbaycan Ordusu|AK-74|T-90S|2S3 Akatsiya|-|-|Bayraktar TB2
tr|Turk Silahli Kuvvetleri|MPT-76|Leopard 2A4|T-155 Firtina|Istanbul class|Reis class|Bayraktar TB2
il|Tzva HaHagana LeYisrael|X95|Merkava Mk 4|M109|Sa'ar 6|Dolphin class|Hermes 450
ps|Quwat al-Amn al-Watani|AK-47|-|-|-|-|-
lb|Al-Jaysh al-Lubnani|M4|M60|M109|-|-|-
sy|Al-Jaysh al-Arabi as-Suri|AK-47|T-72|BM-21 Grad|-|-|-
jo|Al-Jaysh al-Arabi al-Urduni|M16|Leclerc|M109|-|-|-
iq|Al-Jaysh al-Iraqi|M4|M1A1 Abrams|M109|-|-|CH-4
ir|Artesh|G3|Karrar|BM-21 Grad|Moudge class|Kilo class|Mohajer-6
sa|Al-Quwwat al-Musallaha|G36|M1A2 Abrams|CAESAR|Al Riyadh class|-|Wing Loong II
kw|Al-Jaysh al-Kuwayti|M4|M1A2 Abrams|PLZ-45|-|-|-
bh|Quwat Difa al-Bahrain|M16|M1A2 Abrams|M270|Oliver Hazard Perry|-|-
qa|Al-Quwwat al-Qatariyya|-|Leopard 2A7+|PzH 2000|Doha class|-|Bayraktar TB2
ae|Al-Quwwat al-Imaratiyya|Caracal CAR 816|Leclerc|M109|Baynunah class|-|Wing Loong II
om|Al-Jaysh as-Sultani al-Umani|-|Challenger 2|G6 Rhino|Khareef class|-|-
ye|Al-Quwwat al-Yamaniyya|AK-47|T-72|BM-21 Grad|-|-|-
eg|Al-Quwwat al-Musallaha|Maadi AKM|M1A1 Abrams|BM-21 Grad|FREMM class|Type 209|Wing Loong
ly|Al-Jaysh al-Libi|AK-47|T-72|BM-21 Grad|-|-|Bayraktar TB2
tn|Al-Jaysh al-Watani at-Tunisi|Steyr AUG|M60|M109|-|-|TAI Anka
dz|Al-Jaysh al-Watani ash-Shaabi|AKM|T-90SA|BM-30 Smerch|MEKO A-200|Kilo class|CH-4
ma|Al-Quwwat al-Musallaha|M16|M1A2 Abrams|M142 HIMARS|FREMM class|-|Bayraktar TB2
mr|Al-Jaysh al-Watani|-|-|-|-|-|-
sn|Forces armees senegalaises|-|WMA-301|TRF1|-|-|-
gm|Gambia Armed Forces|-|-|-|-|-|-
gw|Forcas Armadas|AK-47|-|-|-|-|-
gn|Forces armees guineennes|AK-47|-|-|-|-|-
sl|Sierra Leone Armed Forces|-|-|-|-|-|-
lr|Armed Forces of Liberia|-|-|-|-|-|-
ci|Forces armees de Cote d'Ivoire|AK-47|-|-|-|-|-
ml|Forces armees maliennes|AK-47|-|BM-21 Grad|-|-|Bayraktar TB2
bf|Forces armees nationales|AK-47|-|-|-|-|Bayraktar TB2
ne|Forces armees nigeriennes|AK-47|ZFB-05|-|-|-|Bayraktar TB2
gh|Ghana Armed Forces|-|-|-|-|-|-
tg|Forces armees togolaises|-|T-55|-|-|-|-
bj|Forces armees beninoises|-|-|-|-|-|-
ng|Nigerian Armed Forces|AK-47|VT-4|BM-21 Grad|MEKO 360|-|Wing Loong II
cm|Forces armees camerounaises|-|WMA-301|-|-|-|-
td|Armee nationale tchadienne|AK-47|T-55|BM-21 Grad|-|-|TAI Anka
cf|Forces armees centrafricaines|AK-47|-|-|-|-|-
gq|Fuerzas Armadas|AK-47|T-55|-|-|-|-
ga|Forces armees gabonaises|-|EE-9 Cascavel|-|-|-|-
cg|Forces armees congolaises|AK-47|T-55|BM-21 Grad|-|-|-
cd|Forces armees de la RDC|AK-47|T-72|BM-21 Grad|-|-|CH-4
ao|Forcas Armadas Angolanas|AKM|T-72|BM-21 Grad|-|-|-
st|Forcas Armadas|AK-47|-|-|-|-|-
cv|Forcas Armadas de Cabo Verde|-|-|-|-|-|-
sd|Al-Quwwat al-Musallaha|AK-47|T-72|BM-21 Grad|-|-|Mohajer-6
ss|South Sudan Defence Forces|AK-47|T-72|BM-21 Grad|-|-|-
er|Hailtat Mekelakel Ertra|AK-47|T-55|BM-21 Grad|-|-|-
et|Ye Ityopya Mekelakeya Hayl|AK-47|T-72|BM-21 Grad|-|-|Wing Loong II
dj|Forces armees djiboutiennes|-|-|-|-|-|Bayraktar TB2
so|Ciidanka Qalabka Sida|AK-47|-|-|-|-|Bayraktar TB2
ke|Kenya Defence Forces|-|Vickers Mk 3|Nora B-52|-|-|-
ug|Uganda People's Defence Force|AK-47|T-90S|ATMOS 2000|-|-|-
rw|Rwanda Defence Force|-|T-55|CS/SH-1|-|-|-
bi|Force de defense nationale|AK-47|BTR-80|BM-21 Grad|-|-|-
tz|JWTZ|-|Type 59G|BM-21 Grad|-|-|-
mw|Malawi Defence Force|-|Eland|L118|-|-|-
zm|Zambian Defence Force|AK-47|T-55|BM-21 Grad|-|-|CH-4
zw|Zimbabwe Defence Forces|-|-|-|-|-|-
mz|Forcas Armadas de Defesa|AK-47|T-55|BM-21 Grad|-|-|-
na|Namibian Defence Force|-|-|-|-|-|-
bw|Botswana Defence Force|-|SK-105|-|-|-|-
za|S. African National Defence|Vektor R4|Olifant|G6 Rhino|Valour class|Heroine class|-
sz|Umbutfo Eswatini Defence|-|RG-31 Nyala|-|-|-|-
ls|Lesotho Defence Force|-|T-55|-|-|-|-
mg|Tafika Malagasy|-|PT-76|D-30|-|-|-
mu|Mauritius Police Force|-|-|-|-|-|-
sc|Seychelles Defence Forces|-|-|-|-|-|-
km|Armee nationale de developpement|-|-|-|-|-|-
kz|Kazakstan Karuly Kushteri|AK-74|T-72|BM-21 Grad|-|-|Wing Loong
uz|O'zbekiston Qurolli Kuchlari|AK-74|T-72|BM-21 Grad|-|-|-
tm|Turkmenistanyn Yaragly Guychleri|AK-74|T-90S|BM-21 Grad|-|-|CH-4
kg|Kyrgyz Kuraldu Kuchtoru|AK-74|T-72|BM-21 Grad|-|-|Bayraktar TB2
tj|Quvvahoi Musallahi Tojikiston|AK-74|T-72|BM-21 Grad|-|-|-
af|Islami Emarat Urdu|M4|T-62|BM-21 Grad|-|-|-
pk|Pak Fauj|G3|Al-Khalid|SH-15|Tughril class|Agosta 90B|Wing Loong II
in|Bharatiya Thalsena|INSAS|T-90S Bhishma|K9 Vajra-T|Visakhapatnam|Kalvari|Heron
np|Nepali Sena|M16|-|-|-|-|-
bt|Royal Bhutan Army|-|-|-|-|-|-
bd|Bangladesh Sena Bahini|BD-08|VT-5|Nora B-52|Bangabandhu|Type 035G|Bayraktar TB2
lk|Sri Lanka Yuddha Hamudava|Type 56|T-55AM2|RM-70|Gajabahu class|-|-
mv|Maldives National Defence Force|-|-|-|-|-|Bayraktar TB2
cn|Zhongguo Renmin Jiefangjun|QBZ-191|Type 99A|PCL-181|Type 055|Type 093|Wing Loong II
mn|Mongol Ulsyn Zevsegt Khuchin|AK-74|T-72|BM-21 Grad|-|-|-
kp|Joson Inmingun|Type 88|Chonma-ho|M-1978 Koksan|Choe Hyon class|Romeo class|-
kr|Daehanminguk Gukgun|K2|K2 Black Panther|K9 Thunder|Sejong the Great|Dosan Ahn Changho|RQ-4 Global Hawk
jp|Jieitai|Howa Type 20|Type 10|Type 99 155mm|Maya class|Taigei class|ScanEagle
mm|Tatmadaw|MA-1|T-72S|Norinco SH1|Kyan Sittha class|Kilo class|CH-4
th|Kong Thap Thai|M16|VT-4|ATMOS 2000|Bhumibol Adulyadej|-|Hermes 900
la|Kongthap Pasason Lao|AK-47|T-72|BM-21 Grad|-|-|-
kh|Kangtoap Khemarak Phoumin|Type 97|T-55|SH-1|-|-|-
vn|Quan doi Nhan dan Viet Nam|STV|T-90S|K9 Thunder|Gepard class|Kilo class|-
ph|Sandatahang Lakas|M4|Sabrah|ATMOS 2000|Miguel Malvar|-|Hermes 900
my|Angkatan Tentera Malaysia|M4|PT-91M Pendekar|ASTROS II|Lekiu class|Scorpene class|-
sg|Singapore Armed Forces|SAR 21|Leopard 2SG|SSPH-1 Primus|Formidable class|Invincible class|Heron
bn|Angkatan Bersenjata Diraja|M16|-|-|Darussalam class|-|-
id|Tentara Nasional Indonesia|SS2|Leopard 2RI|CAESAR|Martadinata class|Nagapasa class|CH-4
tl|FALINTIL-FDTL|M16|-|-|-|-|-
pg|PNG Defence Force|M16|-|-|-|-|-
au|Australian Defence Force|EF88 Austeyr|M1A2 Abrams|M777|Hobart class|Collins class|MQ-4C Triton
nz|Te Ope Katua o Aotearoa|MARS-L|NZLAV|L119 Light Gun|Anzac class|-|-
fj|Fiji Military Forces|M4|-|KH178|-|-|-
sb|Royal Solomon Islands Police|-|-|-|-|-|-
vu|Vanuatu Mobile Force|-|-|-|-|-|-
ws|Samoa Police|-|-|-|-|-|-
to|His Majesty's Armed Forces|-|-|-|-|-|-
ki|Kiribati Police Service|-|-|-|-|-|-
tv|Tuvalu Police Force|-|-|-|-|-|-
nr|Nauru Police Force|-|-|-|-|-|-
pw|Palau Bureau of Public Safety|-|-|-|-|-|-
fm|FSM National Police|-|-|-|-|-|-
mh|Marshall Islands Police|-|-|-|-|-|-
`;
