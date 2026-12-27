/**
 * Every member and observer state of the United Nations: ISO code, longitude and latitude of its capital,
 * weight in the world from 1 to 10, largest faith and usual side.
 * Faiths: c catholic, e other christian, m muslim, j jewish, o other, n none. Sides: w west, e east, s neither.
 */
export const NATION_ROWS = `
us -77 38.9 10 e w|ca -75.7 45.4 6 c w|mx -99.1 19.4 6 c s|gt -90.5 14.6 2 c s|bz -88.8 17.3 1 c s
sv -89.2 13.7 2 c s|hn -87.2 14.1 2 c s|ni -86.3 12.1 2 c e|cr -84.1 9.9 2 c w|pa -79.5 9 3 c w
cu -82.4 23.1 3 c e|do -69.9 18.5 2 c s|ht -72.3 18.5 1 c s|jm -76.8 18 1 e s|bs -77.3 25.1 1 e w
bb -59.6 13.1 1 e s|tt -61.5 10.7 1 c s|lc -61 14 1 c s|vc -61.2 13.2 1 e s|gd -61.7 12.1 1 c s
ag -61.8 17.1 1 e s|dm -61.4 15.3 1 c s|kn -62.7 17.3 1 e s|co -74.1 4.7 4 c w|ve -66.9 10.5 4 c e
gy -58.2 6.8 1 e s|sr -55.2 5.8 1 e s|ec -78.5 -0.2 3 c s|pe -77 -12 4 c s|bo -68.1 -16.5 2 c e
br -47.9 -15.8 7 c s|py -57.6 -25.3 2 c w|uy -56.2 -34.9 3 n w|cl -70.6 -33.4 4 c w
gb -0.1 51.5 8 e w|ie -6.3 53.3 4 c w|fr 2.3 48.9 8 n w|es -3.7 40.4 6 c w|pt -9.1 38.7 4 c w
de 13.4 52.5 8 n w|nl 4.9 52.4 6 n w|be 4.4 50.8 5 c w|lu 6.1 49.6 3 c w|ch 7.4 46.9 6 c s
at 16.4 48.2 4 c w|it 12.5 41.9 7 c w|va 12.4 42.6 4 c s|sm 13 44.3 1 c w|mc 7.4 43.2 1 c w
ad 1.5 42.5 1 c w|mt 14.5 35.9 1 c w|dk 12.6 55.7 5 e w|no 10.7 59.9 5 e w|se 18.1 59.3 5 e w
fi 24.9 60.2 4 e w|is -21.9 64.1 2 e w|ee 24.8 59.4 2 n w|lv 24.1 56.9 2 e w|lt 25.3 54.7 2 c w
pl 21 52.2 6 c w|cz 14.4 50.1 4 n w|sk 17.1 48.1 3 c w|hu 19 47.5 3 c w|ro 26.1 44.4 4 e w
bg 23.3 42.7 3 e w|gr 23.7 38 4 e w|cy 33.4 35.2 2 e w|si 14.5 46.1 2 c w|hr 16 45.8 3 c w
ba 18.4 43.9 2 m w|me 19.3 42.4 1 e w|rs 20.5 44.8 3 e s|mk 21.4 42 1 e w|al 19.8 41.3 1 m w
md 28.9 47 1 e w|ua 30.5 50.5 5 e w|by 27.6 53.9 3 e e|ru 37.6 55.8 9 e e|ge 44.8 41.7 2 e w
am 44.5 40.2 2 e s|az 49.9 40.4 3 m s|tr 32.9 39.9 6 m s|il 35.2 31.8 6 j w|ps 35.2 32.2 1 m s
lb 35.5 33.9 2 m s|sy 36.3 33.5 3 m s|jo 35.9 32 3 m w|iq 44.4 33.3 4 m s|ir 51.4 35.7 6 m e
sa 46.7 24.7 7 m w|kw 48 29.4 4 m w|bh 50.6 26.2 2 m w|qa 51.5 25.3 5 m s|ae 54.4 24.5 5 m w
om 58.4 23.6 3 m s|ye 44.2 15.4 2 m s|eg 31.2 30 5 m s|ly 13.2 32.9 3 m s|tn 10.2 36.8 2 m s
dz 3.1 36.8 4 m e|ma -6.8 34 4 m w|mr -16 18.1 1 m s|sn -17.4 14.7 2 m w|gm -16.6 13.5 1 m s
gw -15.6 11.9 1 m s|gn -13.7 9.5 1 m s|sl -13.2 8.5 1 m s|lr -10.8 6.3 1 e w|ci -5.3 6.8 2 m w
ml -8 12.6 1 m e|bf -1.5 12.4 1 m e|ne 2.1 13.5 1 m e|gh -0.2 5.6 2 e w|tg 1.2 6.1 1 e s
bj 2.6 6.5 1 e s|ng 7.5 9.1 5 m s|cm 11.5 3.9 2 c s|td 15 12.1 1 m s|cf 18.6 4.4 1 e e
gq 8.8 3.8 1 c s|ga 9.5 0.4 1 c s|cg 15.3 -4.3 1 c s|cd 15.3 -4.6 3 c s|ao 13.2 -8.8 3 c s
st 6.7 0.3 1 c s|cv -23.5 14.9 1 c w|sd 32.5 15.6 2 m s|ss 31.6 4.9 1 c s|er 38.9 15.3 1 e e
et 38.7 9 3 e s|dj 43.1 11.6 1 m s|so 45.3 2 1 m s|ke 36.8 -1.3 3 e w|ug 32.6 0.3 2 c s
rw 30.1 -1.9 1 c s|bi 29.9 -3.4 1 c s|tz 35.7 -6.2 2 e s|mw 33.8 -14 1 e s|zm 28.3 -15.4 2 e s
zw 31 -17.8 2 e e|mz 32.6 -26 2 c s|na 17.1 -22.6 1 e s|bw 25.9 -24.7 1 e w|za 28.2 -25.7 5 e s
sz 31.1 -26.3 1 e s|ls 27.5 -29.3 1 c s|mg 47.5 -18.9 1 e s|mu 57.5 -20.2 1 o s|sc 55.5 -4.6 1 c s
km 43.3 -11.7 1 m s|kz 71.4 51.2 4 m e|uz 69.2 41.3 3 m s|tm 58.4 37.9 2 m s|kg 74.6 42.9 1 m e
tj 68.8 38.6 1 m e|af 69.2 34.5 2 m s|pk 73.1 33.7 5 m e|in 77.2 28.6 8 o s|np 85.3 27.7 1 o s
bt 89.6 27.5 1 o s|bd 90.4 23.8 3 m s|lk 79.9 6.9 2 o s|mv 73.5 4.2 1 m s|cn 116.4 39.9 10 n e
mn 106.9 47.9 1 o s|kp 125.8 39 4 n e|kr 127 37.6 7 n w|jp 139.7 35.7 8 o w|mm 96.1 19.8 2 o e
th 100.5 13.8 4 o s|la 102.6 18 1 o e|kh 104.9 11.6 2 o e|vn 105.8 21 5 n s|ph 121 14.6 4 c w
my 101.7 3.1 4 m s|sg 103.8 1.3 6 o w|bn 114.9 4.9 1 m s|id 106.8 -6.2 6 m s|tl 125.6 -8.6 1 c s
pg 147.2 -9.4 1 e s|au 149.1 -35.3 6 n w|nz 174.8 -41.3 4 n w|fj 178.4 -18.1 1 e s|sb 160 -9.4 1 e s
vu 168.3 -17.7 1 e s|ws -171.8 -13.8 1 e s|to -175.2 -21.1 1 e s|ki 173 1.3 1 c s|tv 179.2 -8.5 1 e s
nr 166.9 -0.5 1 e s|pw 134.5 7.5 1 c w|fm 158.2 6.9 1 c w|mh 171.4 7.1 1 e w
`;

/** The countries younger than the oldest era of the game, by the year they became one. */
export const FOUNDED_ROWS = `
1931 za|1932 iq sa|1943 lb|1944 is|1945 id vn|1946 jo ph sy|1947 in pk|1948 il kp kr lk mm|1951 ly|1953 kh la
1956 ma sd tn|1957 gh my|1958 gn|1960 bf bj cd cf cg ci cm cy ga mg ml mr ne ng sn so td tg|1961 kw sl tz
1962 bi dz jm rw tt ug ws|1963 ke|1964 mt mw zm|1965 gm mv sg|1966 bb bw gy ls|1968 gq mu nr sz|1970 fj om to
1971 ae bd bh qa|1973 bs|1974 gd gw|1975 ao cv km mz pg sr st|1976 sc|1977 dj|1978 dm sb tv|1979 ki lc vc
1980 vu zw|1981 ag bz|1983 kn|1984 bn|1986 fm mh|1988 ps|1990 na
1991 am az by ee ge hr kg kz lt lv md mk si tj tm ua uz|1992 ba|1993 cz er sk|1994 pw|2002 tl|2006 me|2011 ss
`;
