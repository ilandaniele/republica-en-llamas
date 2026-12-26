import { isNation } from '@republica/game-engine';

/** GDELT names countries by their FIPS 10-4 code; these are the ones that differ from ISO 3166. */
const FIPS_TO_ISO = `AG:dz AN:ad AC:ag AS:au AU:at AJ:az BF:bs BA:bh BG:bd BO:by BH:bz BN:bj BL:bo BK:ba BC:bw
  BX:bn BU:bg UV:bf BM:mm BY:bi CB:kh CT:cf CD:td CI:cl CH:cn CN:km CF:cg CG:cd CS:cr IV:ci EZ:cz DA:dk DO:dm
  DR:do TT:tl ES:sv EK:gq EN:ee GB:ga GA:gm GG:ge GM:de GJ:gd GV:gn PU:gw HA:ht HO:hn IC:is IZ:iq EI:ie IS:il
  JA:jp KR:ki KS:kr KN:kp KU:kw LG:lv LE:lb LT:ls LI:lr LS:li LH:lt MK:mk MA:mg MI:mw RM:mh MP:mu MN:mc MG:mn
  MJ:me MO:ma WA:na NU:ni NG:ne NI:ng MU:om PS:pw PM:pa PP:pg PA:py RP:ph PO:pt RS:ru RI:rs SC:kn ST:lc
  TP:st SG:sn SE:sc SN:sg LO:sk BP:sb SF:za OD:ss SP:es CE:lk SU:sd NS:sr WZ:sz SW:se SZ:ch TI:tj TO:tg TN:to
  TD:tt TS:tn TU:tr TX:tm UP:ua UK:gb NH:vu VT:va VM:vn YM:ye ZA:zm ZI:zw GZ:ps WE:ps`;

/** Codes that would read as another country: Bermuda is BD, Martinique MB, and so on. */
const NOBODY =
  'AQ AR AT AV AY BD BS BV CJ CK CR CW DX GI GK GL GO GP GQ JE JN JU KV MB MC MF MH NC NE NF NT PC PF PG RE RN RQ SB SH SV SX TB TE TK TL TW VI VQ WF WI WQ';

const ISO = new Map<string, string | null>([
  ...NOBODY.split(' ').map((code) => [code, null] as const),
  ...FIPS_TO_ISO.trim()
    .split(/\s+/)
    .map((pair) => pair.split(':') as [string, string]),
]);

/** The country of the game a FIPS code stands for, if it is one. */
export function nationOfFips(code: string): string | null {
  const known = ISO.get(code);
  const id = known === undefined ? code.toLowerCase() : known;
  return isNation(id) ? id : null;
}
