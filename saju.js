/* 재물운 행운아이템 — 만세력·오행·대운·재물운 엔진 (saju.js)
 * 절기 시각: 천문 계산(태양 겉보기 황경)으로 산출한 1900~2060년 24절기(절) 표 (KST, 분 단위)
 * 음양력 변환: 한국천문연구원(KARI) 기준 음양력 데이터(1900~2050)
 * 일주: 그레고리력 율리우스일(JD) 기반 만세력 공식. 자시(23:00~00:59)는 다음 날 일주로 계산(조자시).
 */
(function (root) {
  'use strict';

  const TERM_YEAR_START = 1900;
const SOLAR_TERMS = [[7384,49852,92722,136253,180535,225459,270730,315951,360737,404833,448180,490916],[7733,50200,93071,136604,180891,225817,271088,316306,361090,405187,448535,491273],[8091,50558,93428,136958,181239,226160,271427,316642,361427,405525,448878,491621],[8444,50911,93779,137306,181586,226507,271777,316996,361782,405882,449233,491975],[8797,51264,94132,137659,181939,226861,272132,317352,362138,406236,449585,492325],[7707,50176,93046,136575,180854,225774,271040,316257,361042,405140,448490,491231],[8053,50524,93396,136927,181209,226129,271396,316612,361396,405495,448847,491589],[8411,50879,93747,137275,181554,226473,271739,316956,361742,405843,449196,491939],[8761,51227,94094,137620,181899,226819,272088,317307,362092,406191,449542,492284],[7665,50133,93001,136530,180811,225734,271004,316223,361007,405103,448453,491195],[8018,50487,93357,136883,181160,226077,271341,316557,361342,405441,448793,491537],[8361,50830,93699,137225,181500,226418,271685,316905,361693,405795,449147,491888],[8707,51173,94041,137568,181847,226768,272037,317257,362046,406147,449499,492239],[7618,50083,92949,136476,180755,225674,270939,316156,360943,405044,448398,491141],[7963,50429,93296,136822,181100,226020,271287,316505,361293,405395,448751,491497],[8320,50785,93648,137169,181443,226360,271628,316848,361637,405741,449098,491844],[8668,51134,93997,137518,181790,226706,271974,317195,361985,406088,449442,492186],[7569,50038,92905,136430,180706,225623,270890,316110,360900,405002,448357,491101],[7924,50393,93261,136785,181058,225971,271232,316448,361236,405340,448699,491446],[8271,50739,93606,137129,181402,226317,271581,316798,361588,405693,449052,491798],[8621,51086,93951,137475,181751,226671,271939,317158,361947,406049,449405,492150],[7534,50000,92865,136389,180664,225582,270847,316064,360850,404951,448305,491051],[7877,50346,93214,136738,181013,225931,271198,316417,361206,405309,448665,491411],[8234,50700,93564,137086,181358,226275,271542,316765,361557,405663,449020,491765],[8585,51050,93912,137433,181706,226622,271890,317112,361906,406012,449369,492113],[7493,49957,92820,136343,180618,225537,270805,316027,360820,404927,448286,491032],[7854,50318,93180,136698,180968,225882,271146,316364,361156,405265,448628,491379],[8205,50670,93530,137046,181313,226225,271490,316712,361506,405615,448977,491726],[8551,51016,93877,137395,181664,226577,271844,317068,361862,405970,449330,492077],[7462,49929,92792,136311,180580,225491,270752,315969,360760,404867,448227,490976],[7802,50271,93137,136657,180927,225838,271100,316317,361109,405218,448580,491331],[8156,50621,93482,137000,181270,226182,271446,316665,361457,405567,448930,491680],[8505,50969,93829,137346,181615,226528,271792,317012,361803,405910,449270,492018],[7403,49869,92731,136251,180522,225438,270705,315926,360718,404824,448183,490931],[7756,50224,93086,136604,180871,225782,271045,316264,361056,405165,448527,491276],[8102,50569,93430,136946,181212,226122,271386,316608,361404,405516,448878,491625],[8447,50909,93769,137287,181557,226471,271738,316963,361761,405873,449235,491982],[7364,49825,92684,136201,180471,225383,270646,315866,360660,404771,448135,490886],[7711,50175,93034,136549,180815,225727,270992,316213,361008,405121,448488,491242],[8068,50530,93386,136897,181161,226072,271339,316564,361362,405477,448844,491597],[8424,50887,93744,137255,181516,226424,271688,316912,361709,405822,449187,491938],[7324,49790,92650,136165,180430,225339,270603,315826,360624,404738,448104,490856],[7682,50148,93009,136524,180787,225693,270952,316170,360966,405082,448451,491207],[8035,50500,93359,136871,181133,226039,271299,316519,361315,405431,448799,491553],[8379,50843,93700,137214,181480,226391,271656,316879,361676,405789,449155,491908],[7294,49759,92618,136132,180397,225306,270567,315785,360578,404689,448054,490808],[7636,50104,92965,136479,180742,225649,270911,316132,360928,405041,448407,491160],[7986,50450,93308,136820,181083,225991,271256,316481,361281,405397,448764,491516],[8340,50802,93658,137169,181432,226341,271604,316826,361625,405740,449107,491858],[7241,49703,92559,136072,180337,225247,270512,315735,360534,404651,448020,490773],[7599,50061,92915,136424,180685,225591,270853,316075,360874,404992,448364,491122],[7950,50413,93267,136773,181029,225933,271194,316418,361218,405336,448707,491462],[8290,50753,93607,137115,181374,226281,271545,316771,361574,405692,449062,491815],[7202,49666,92522,136033,180292,225196,270455,315675,360473,404590,447961,490717],[7545,50011,92869,136379,180638,225541,270799,316019,360818,404937,448311,491068],[7896,50358,93211,136719,180978,225884,271146,316370,361172,405292,448665,491423],[8250,50712,93564,137071,181330,226236,271498,316720,361519,405636,449006,491762],[7150,49615,92470,135979,180238,225145,270408,315632,360432,404550,447920,490676],[7504,49969,92825,136332,180589,225492,270754,315977,360779,404899,448272,491030],[7858,50322,93177,136683,180939,225840,271100,316324,361128,405250,448622,491377],[8202,50663,93516,137024,181283,226189,271453,316680,361485,405609,448982,491738],[7123,49582,92435,135942,180201,225106,270367,315589,360389,404511,447886,490646],[7475,49937,92789,136294,180550,225451,270711,315934,360735,404858,448235,490997],[7826,50288,93137,136639,180892,225795,271058,316286,361092,405216,448592,491353],[8182,50645,93496,136998,181251,226152,271412,316636,361440,405562,448935,491693],[7082,49546,92401,135907,180162,225062,270322,315545,360348,404471,447847,490605],[7434,49898,92751,136257,180511,225410,270667,315889,360692,404817,448195,490958],[7788,50251,93102,136605,180858,225756,271013,316235,361038,405161,448537,491297],[8126,50587,93438,136941,181196,226099,271362,316587,361392,405514,448889,491648],[7037,49499,92351,135855,180110,225012,270272,315494,360295,404417,447791,490551],[7382,49846,92698,136202,180454,225352,270611,315834,360638,404762,448138,490897],[7725,50185,93035,136536,180788,225689,270951,316180,360990,405119,448497,491256],[8082,50540,93388,136889,181141,226042,271303,316529,361335,405462,448839,491599],[6985,49444,92293,135794,180046,224947,270208,315433,360239,404367,447748,490510],[7340,49800,92647,136145,180394,225292,270551,315777,360585,404715,448098,490865],[7697,50159,93006,136502,180747,225642,270900,316125,360933,405062,448443,491206],[8037,50499,93348,136846,181095,225991,271251,316478,361288,405418,448799,491561],[6951,49413,92264,135766,180016,224912,270168,315390,360196,404324,447706,490471],[7303,49767,92618,136119,180369,225263,270517,315738,360542,404671,448054,490820],[7651,50112,92960,136458,180707,225605,270865,316091,360900,405030,448413,491178],[8009,50469,93316,136815,181065,225964,271224,316449,361254,405379,448758,491521],[6913,49375,92225,135725,179975,224873,270132,315357,360163,404290,447668,490431],[7262,49725,92575,136073,180320,225216,270475,315702,360512,404642,448024,490788],[7619,50080,92927,136424,180671,225566,270823,316050,360860,404991,448372,491134],[7961,50419,93265,136762,181011,225909,271169,316398,361210,405343,448725,491488],[6875,49332,92176,135674,179923,224820,270079,315304,360113,404245,447629,490396],[7228,49688,92532,136026,180271,225165,270421,315646,360455,404587,447973,490741],[7573,50032,92874,136364,180606,225499,270759,315989,360804,404940,448326,491092],[7923,50383,93227,136719,180962,225855,271113,316340,361152,405285,448669,491434],[6826,49287,92134,135630,179874,224765,270020,315244,360054,404187,447573,490341],[7173,49634,92479,135973,180216,225106,270361,315586,360398,404534,447923,490694],[7528,49988,92832,136325,180567,225458,270713,315937,360747,404881,448268,491036],[7868,50328,93172,136665,180909,225802,271060,316288,361098,405231,448617,491384],[6776,49237,92082,135577,179822,224715,269972,315198,360008,404140,447525,490294],[7128,49591,92438,135932,180174,225065,270320,315544,360355,404489,447876,490643],[7474,49933,92776,136268,180510,225403,270661,315892,360709,404847,448235,491002],[7831,50288,93130,136622,180866,225761,271020,316249,361062,405199,448586,491354],[6744,49202,92044,135536,179780,224673,269930,315156,359969,404105,447495,490265],[7098,49557,92397,135885,180123,225014,270271,315500,360316,404456,447848,490621],[7457,49917,92758,136245,180481,225369,270625,315854,360670,404808,448198,490967],[7801,50260,93103,136592,180830,225719,270974,316203,361019,405158,448548,491317],[6709,49169,92012,135504,179745,224634,269887,315112,359926,404065,447457,490229],[7063,49524,92367,135858,180097,224985,270236,315459,360271,404409,447802,490574],[7408,49865,92705,136193,180431,225320,270576,315804,360620,404761,448153,490925],[7758,50216,93056,136543,180783,225674,270931,316160,360973,405109,448498,491269],[6663,49123,91965,135454,179693,224582,269837,315064,359877,404013,447402,490173],[7007,49467,92309,135795,180031,224917,270172,315401,360219,404361,447755,490527],[7360,49818,92658,136145,180380,225267,270522,315751,360570,404711,448104,490874],[7705,50160,92999,136486,180724,225612,270867,316096,360914,405057,448450,491222],[6614,49070,91907,135394,179631,224519,269774,315001,359818,403960,447356,490132],[6969,49428,92266,135750,179984,224870,270123,315349,360165,404306,447702,490478],[7314,49773,92610,136092,180323,225208,270462,315694,360514,404659,448055,490829],[7664,50122,92961,136446,180680,225566,270821,316051,360869,405012,448406,491179],[6574,49033,91875,135362,179598,224483,269735,314961,359776,403918,447314,490088],[6924,49383,92222,135707,179940,224823,270075,315303,360122,404268,447667,490444],[7280,49738,92576,136059,180293,225178,270432,315662,360480,404623,448019,490793],[7628,50086,92923,136408,180642,225529,270784,316013,360831,404973,448368,491141],[6536,48994,91833,135317,179551,224437,269691,314920,359739,403882,447278,490053],[6889,49348,92188,135673,179905,224789,270042,315271,360090,404235,447632,490406],[7239,49694,92530,136011,180243,225127,270381,315613,360437,404586,447984,490758],[7590,50043,92877,136358,180591,225479,270735,315966,360788,404935,448334,491109],[6503,48959,91794,135275,179507,224392,269646,314874,359693,403839,447239,490017],[6854,49311,92144,135620,179846,224726,269978,315209,360032,404182,447585,490366],[7205,49662,92496,135973,180199,225078,270331,315563,360387,404536,447935,490713],[7549,50007,92843,136322,180550,225430,270680,315909,360731,404880,448280,491057],[6453,48910,91747,135228,179457,224337,269585,314812,359632,403781,447184,489964],[6803,49262,92099,135580,179809,224688,269937,315163,359981,404129,447532,490312],[7150,49606,92439,135917,180145,225026,270277,315507,360328,404477,447878,490657],[7494,49951,92785,136263,180492,225376,270630,315861,360682,404828,448227,491004],[6402,48860,91697,135178,179408,224290,269542,314772,359592,403738,447137,489914],[6750,49208,92043,135521,179746,224624,269875,315107,359933,404085,447488,490267],[7103,49558,92391,135868,180095,224976,270229,315463,360290,404443,447845,490623],[7456,49909,92740,136217,180446,225328,270581,315813,360638,404790,448194,490973],[6368,48821,91652,135128,179354,224233,269485,314716,359540,403694,447101,489885],[6724,49181,92012,135486,179709,224587,269838,315069,359894,404047,447453,490236],[7075,49531,92361,135834,180055,224931,270181,315414,360242,404397,447804,490585],[7423,49879,92711,136186,180409,225287,270537,315769,360595,404749,448154,490936],[6334,48791,91626,135104,179329,224207,269455,314683,359505,403657,447064,489847],[6686,49143,91975,135449,179671,224545,269792,315021,359846,404001,447410,490196],[7036,49492,92323,135795,180018,224895,270146,315378,360204,404357,447762,490545],[7383,49839,92671,136145,180369,225248,270499,315730,360554,404705,448109,490890],[6288,48745,91577,135052,179274,224150,269398,314628,359453,403607,447013,489795],[6635,49092,91925,135400,179623,224498,269747,314979,359805,403960,447367,490149],[6985,49438,92267,135740,179962,224838,270088,315320,360150,404307,447715,490497],[7332,49784,92611,136083,180305,225184,270436,315668,360496,404653,448061,490845],[6242,48696,91525,134997,179219,224097,269348,314579,359405,403560,446969,489755],[6595,49050,91877,135344,179560,224432,269680,314913,359743,403902,447314,490101],[6942,49397,92225,135692,179908,224781,270030,315266,360098,404257,447667,490450],[7289,49744,92574,136045,180264,225138,270386,315618,360448,404606,448016,490800],[6198,48653,91482,134954,179172,224043,269288,314518,359345,403504,446918,489706],[6547,49003,91832,135303,179522,224394,269641,314872,359700,403860,447273,490061],[6901,49355,92181,135649,179867,224740,269989,315221,360051,404210,447622,490408],[7248,49702,92529,135997,180214,225089,270340,315573,360402,404559,447969,490755],[6155,48612,91443,134914,179133,224007,269257,314490,359318,403476,446886,489671],[6512,48967,91795,135262,179477,224347,269593,314827,359659,403822,447236,490023],[6862,49315,92141,135608,179823,224695,269945,315181,360015,404178,447592,490378],[7215,49666,92491,135959,180177,225052,270302,315536,360367,404529,447943,490730],[6129,48582,91406,134872,179086,223956,269202,314433,359264,403426,446842,489634],[6478,48934,91759,135223,179435,224304,269551,314785,359617,403781,447196,489986],[6828,49283,92108,135572,179783,224652,269898,315132,359966,404130,447545,490333],[7173,49627,92453,135919,180132,225001,270247,315479,360310,404473,447888,490677]];
const LUNAR_DATA = [
  0x830084bd,0x82c404ae,0x82c60a57,0x82fe554d,0xc2c40d26,0x82c60d95,0x83014655,0x82c4056a,0xc2c609ad,0x8300255d,
  0x82c404ae,0x83006a5b,0xc2c40a4d,0x82c40d25,0x83005da9,0x82c60b55,0xc2c4056a,0x83002ada,0x82c6095d,0x830074bb,
  0xc2c4049b,0x82c40a4b,0x83005b4b,0x82c406a9,0xc2c40ad4,0x83024bb5,0x82c402b6,0x82c6095b,0xc3002537,0x82c40497,
  0x82fe6656,0x82c40e4a,0xc2c60ea5,0x830156a9,0x82c605b5,0x82c402b6,0xc30138ae,0x82c4092e,0x83017c8d,0x82c40c95,
  0xc2c40d4a,0x83016d8a,0x82c60b69,0x82c6056d,0xc301425b,0x82c4025d,0x82c4092d,0x83002d2b,0xc2c40a95,0x83007d55,
  0x82c40b4a,0x82c60b55,0xc3015555,0x82c604db,0x82c4025b,0x83013857,0xc2c4052b,0x83008a9b,0x82c40695,0x82c406aa,
  0xc3006aea,0x82c60ab5,0x82c404b6,0x83004aae,0xc2c60a57,0x82c40527,0x82fe3726,0x82c60d95,0xc30076b5,0x82c4056a,
  0x82c609ad,0x830054dd,0xc2c404ae,0x82c40a4e,0x83004d4d,0x82c40d25,0xc3008d59,0x82c40b54,0x82c60d6a,0x8301695a,
  0xc2c6095b,0x82c4049b,0x83004a9b,0x82c40a4b,0xc300ab27,0x82c406a5,0x82c406d4,0x83026b75,0xc2c402b6,0x82c6095b,
  0x830054b7,0x82c40497,0xc2c4064b,0x82fe374a,0x82c60ea5,0x830086d9,0xc2c605ad,0x82c402b6,0x8300596e,0x82c4092e,
  0xc2c40c96,0x83004e95,0x82c40d4a,0x82c60da5,0xc3002755,0x82c4056c,0x83027abb,0x82c4025d,0xc2c4092d,0x83005cab,
  0x82c40a95,0x82c40b4a,0xc3013b4a,0x82c60b55,0x8300955d,0x82c404ba,0xc2c60a5b,0x83005557,0x82c4052b,0x82c40a95,
  0xc3004b95,0x82c406aa,0x82c60ad5,0x830026b5,0xc2c404b6,0x83006a6e,0x82c60a57,0x82c40527,0xc2fe56a6,0x82c60d93,
  0x82c405aa,0x83003b6a,0xc2c6096d,0x8300b4af,0x82c404ae,0x82c40a4d,0xc3016d0d,0x82c40d25,0x82c40d52,0x83005dd4,
  0xc2c60b6a,0x82c6096d,0x8300255b,0x82c4049b,0xc3007a57,0x82c40a4b,0x82c40b25,0x83015b25,0xc2c406d4,0x82c60ada,
  0x830138b6,
];
const LUNAR_BASE_YEAR = 1900;

  var STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  var STEM_KO = ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계'];
  var BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  var BRANCH_KO = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];
  var STEM_EL = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4];
  var BRANCH_EL = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];
  var EL_NAME = ['목', '화', '토', '금', '수'];
  var EL_HANJA = ['木', '火', '土', '金', '水'];
  var EL_KEY = ['wood', 'fire', 'earth', 'metal', 'water'];
  var GEN = [1, 2, 3, 4, 0];   /* 목→화→토→금→수→목 */
  var CTRL = [2, 3, 4, 0, 1];  /* 목→토, 화→금, 토→수, 금→목, 수→화 */
  var HIDDEN = [
    [9], [5, 7, 9], [0, 2, 4], [1], [4, 1, 9], [2, 4, 6],
    [3, 5], [5, 3, 1], [6, 8, 4], [7], [4, 7, 3], [8, 0]
  ];
  var MIN_SOLAR_YEAR = TERM_YEAR_START;
  var MAX_SOLAR_YEAR = TERM_YEAR_START + SOLAR_TERMS.length - 1;
  var KST = 9 * 3600000;
  var DAY = 86400000;

  function mod(n, m) { return ((n % m) + m) % m; }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }

  /* ---------- 결정적 난수 (문자열 해시) ---------- */
  function xmur3(str) {
    var h = 1779033703 ^ str.length;
    for (var i = 0; i < str.length; i++) {
      h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
      h = (h << 13) | (h >>> 19);
    }
    return function () {
      h = Math.imul(h ^ (h >>> 16), 2246822507);
      h = Math.imul(h ^ (h >>> 13), 3266489909);
      h ^= h >>> 16;
      return h >>> 0;
    };
  }
  function makeRng(seedStr) {
    var seed = xmur3(seedStr)();
    return function () {
      seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function pick(rng, arr) { return arr[Math.floor(rng() * arr.length) % arr.length]; }
  function randInt(rng, a, b) { return a + Math.floor(rng() * (b - a + 1)); }

  /* ---------- 음양력 변환 (KARI 데이터) ---------- */
  function lunarData(y) { return LUNAR_DATA[y - LUNAR_BASE_YEAR]; }
  function leapMonth(y) { return (lunarData(y) >> 12) & 0xF; }
  function isLeapLunarYear(y) { return leapMonth(y) > 0; }
  function lunarMonthDays(y, m, leap) {
    var d = lunarData(y);
    if (leap && leapMonth(y) === m) return ((d >> 16) & 1) ? 30 : 29;
    return ((d >> (12 - m)) & 1) ? 30 : 29;
  }
  function lunarYearDays(y) { return (lunarData(y) >> 17) & 0x1FF; }
  function solarYearDays(y) { return ((lunarData(y) >> 30) & 1) ? 366 : 365; }
  var _byLunar = {}, _bySolar = {}, _cumLunar = {}, _cumSolar = {};
  function solarDaysBeforeYear(y) {
    if (y < LUNAR_BASE_YEAR) return 0;
    if (_cumSolar[y] != null) return _cumSolar[y];
    var v = (y - 1 >= LUNAR_BASE_YEAR ? solarDaysBeforeYear(y - 1) : 0) + solarYearDays(y);
    _cumSolar[y] = v; return v;
  }
  function lunarDaysBeforeYear(y) {
    if (y < LUNAR_BASE_YEAR) return 0;
    if (_cumLunar[y] != null) return _cumLunar[y];
    var v = (y - 1 >= LUNAR_BASE_YEAR ? lunarDaysBeforeYear(y - 1) : 0) + lunarYearDays(y);
    _cumLunar[y] = v; return v;
  }
  var SOLAR_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  var BASE_OFFSET = 13; /* 1900년 기준 보정값 (1000년 기준 태양력 누계 - 음력 누계) */
  function solarMonthDays(y, m) {
    return (m === 2 && solarYearDays(y) === 366) ? 29 : SOLAR_MONTH[m - 1];
  }
  function lunarAbsDays(y, m, d, leap) {
    var days = lunarDaysBeforeYear(y - 1);
    for (var i = 1; i < m; i++) {
      days += lunarMonthDays(y, i, false);
      if (leapMonth(y) === i) days += lunarMonthDays(y, i, true);
    }
    if (leap && leapMonth(y) === m) days += lunarMonthDays(y, m, false);
    return days + d;
  }
  function solarAbsDays(y, m, d) {
    var days = solarDaysBeforeYear(y - 1);
    for (var i = 1; i < m; i++) days += solarMonthDays(y, i);
    return days + d - 43 + BASE_OFFSET;
  }
  function lunarToSolar(ly, lm, ld, leap) {
    if (ly < LUNAR_BASE_YEAR || ly > LUNAR_BASE_YEAR + LUNAR_DATA.length - 1) return null;
    if (lm < 1 || lm > 12 || ld < 1) return null;
    if (leap && leapMonth(ly) !== lm) return null;
    if (ld > lunarMonthDays(ly, lm, leap)) return null;
    var a = lunarAbsDays(ly, lm, ld, !!leap);
    var sy = ly;
    /* 하루 여유를 두고 해를 넘기는지 판정 */
    for (var k = 0; k < 2; k++) {
      if (a < solarAbsDays(ly + k + 1, 1, 1)) { sy = ly + k; break; }
    }
    for (var mo = 12; mo >= 1; mo--) {
      var b = solarAbsDays(sy, mo, 1);
      if (a >= b) return { y: sy, m: mo, d: a - b + 1 };
    }
    return null;
  }
  function solarToLunar(sy, sm, sd) {
    var a = solarAbsDays(sy, sm, sd);
    var ly = sy;
    if (a < lunarAbsDays(sy, 1, 1, false)) ly = sy - 1;
    for (var mo = 12; mo >= 1; mo--) {
      var b = lunarAbsDays(ly, mo, 1, false);
      if (a >= b) {
        var isLeap = (leapMonth(ly) === mo) && (a >= lunarAbsDays(ly, mo, 1, true));
        return { y: ly, m: mo, d: a - lunarAbsDays(ly, mo, 1, isLeap) + 1, leap: isLeap };
      }
    }
    return null;
  }

  /* ---------- 절기 ---------- */
  function termMs(year, monthIdx) {
    var row = SOLAR_TERMS[year - TERM_YEAR_START];
    if (!row) return null;
    return Date.UTC(year, 0, 1) - KST + row[monthIdx] * 60000;
  }
  function collectTerms(y) {
    var out = [];
    for (var yy = y - 1; yy <= y + 1; yy++) {
      if (yy < TERM_YEAR_START || yy > MAX_SOLAR_YEAR) continue;
      for (var i = 0; i < 12; i++) out.push({ year: yy, monthIdx: i, ms: termMs(yy, i) });
    }
    return out;
  }
  function prevTerm(ms, y) {
    var list = collectTerms(y), best = null;
    for (var i = 0; i < list.length; i++) {
      if (list[i].ms <= ms && (!best || list[i].ms > best.ms)) best = list[i];
    }
    return best;
  }
  function nextTerm(ms, y) {
    var list = collectTerms(y), best = null;
    for (var i = 0; i < list.length; i++) {
      if (list[i].ms > ms && (!best || list[i].ms < best.ms)) best = list[i];
    }
    return best;
  }

  /* ---------- 일주·십성 ---------- */
  function jdn(y, m, d) {
    var a = Math.floor((14 - m) / 12);
    var yy = y + 4800 - a;
    var mm = m + 12 * a - 3;
    return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
  }
  function dayIndexFromJDN(j) { return mod(j + 49, 60); }
  function ganjiOf(n) { return { stem: mod(n, 10), branch: mod(n, 12), n: mod(n, 60) }; }
  function dayPillar(y, m, d) { return ganjiOf(dayIndexFromJDN(jdn(y, m, d))); }
  function tenGod(dayStem, otherStem) {
    var me = STEM_EL[dayStem], x = STEM_EL[otherStem];
    var same = (dayStem % 2) === (otherStem % 2);
    if (x === me) return same ? '비견' : '겁재';
    if (GEN[me] === x) return same ? '식신' : '상관';
    if (CTRL[me] === x) return same ? '편재' : '정재';
    if (CTRL[x] === me) return same ? '편관' : '정관';
    return same ? '편인' : '정인';
  }
  function relationOf(x, me) {
    if (x === me) return '비겁';
    if (GEN[me] === x) return '식상';
    if (GEN[x] === me) return '인성';
    if (CTRL[me] === x) return '재성';
    return '관성';
  }
  function fmtGanji(ganji) {
    var s = ganji.stem, b = ganji.branch;
    return { hanja: STEMS[s] + BRANCHES[b], ko: STEM_KO[s] + BRANCH_KO[b], stemHanja: STEMS[s], branchHanja: BRANCHES[b], stemKo: STEM_KO[s] + '·' + STEM_KO[s], branchKo: BRANCH_KO[b] };
  }

  function normalizeDate(y, m, d) {
    var dt = new Date(Date.UTC(y, m - 1, d));
    return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate() };
  }

  /* ---------- 사주 분석 ---------- */
  function analyze(input) {
    var calendar = input.calendar === 'lunar' ? 'lunar' : 'solar';
    var sy = input.y, sm = input.m, sd = input.d;
    var lunar = null;
    if (calendar === 'lunar') {
      var s = lunarToSolar(input.y, input.m, input.d, !!input.leap);
      if (!s) return { ok: false, error: '음력 날짜를 확인해 주세요. 그 해에 없는 윤달이거나 날짜 범위를 벗어났어요.' };
      sy = s.y; sm = s.m; sd = s.d;
    }
    if (sy < 1920 || sy > 2045) return { ok: false, error: '1900~2045년 사이 출생 연도만 지원해요.' };
    var hasTime = input.hour != null && input.hour !== '';
    var hh = hasTime ? Number(input.hour) : null;
    var mi = hasTime ? Number(input.minute || 0) : 0;
    var gender = input.gender === 'female' ? 'female' : 'male';
    var birthMsApprox = Date.UTC(sy, sm - 1, sd, hasTime ? hh : 12, hasTime ? mi : 0) - KST;

    /* 연주 (입춘 기준) */
    var ipchun = termMs(sy, 1);
    var sajuYear = birthMsApprox < ipchun ? sy - 1 : sy;
    var yStem = mod(sajuYear - 4, 10), yBranch = mod(sajuYear - 4, 12);

    /* 월주 (절입 기준) */
    var pt = prevTerm(birthMsApprox, sy);
    var mBranch = (pt.monthIdx + 1) % 12;
    var offset = mod(mBranch - 2, 12);
    var tiger = (mod(yStem, 5) * 2 + 2) % 10;
    var mStem = (tiger + offset) % 10;

    /* 일주 (자시 23시 이후는 다음 날) */
    var dy = sy, dm = sm, dd = sd;
    if (hasTime && hh >= 23) {
      var nd = normalizeDate(sy, sm, sd + 1);
      dy = nd.y; dm = nd.m; dd = nd.d;
    }
    var dp = dayPillar(dy, dm, dd);
    var dStem = dp.stem, dBranch = dp.branch;

    /* 시주 */
    var hStem = null, hBranch = null;
    if (hasTime) {
      hBranch = Math.floor(((hh + 1) % 24) / 2);
      hStem = (dStem * 2 + hBranch) % 10;
    }

    function mkPillar(key, label, stem, branch) {
      var hidden = HIDDEN[branch];
      return {
        key: key, label: label,
        stem: stem, branch: branch,
        stemHanja: STEMS[stem], branchHanja: BRANCHES[branch],
        stemKo: STEM_KO[stem], branchKo: BRANCH_KO[branch],
        stemEl: STEM_EL[stem], branchEl: BRANCH_EL[branch],
        stemElName: EL_NAME[STEM_EL[stem]], branchElName: EL_NAME[BRANCH_EL[branch]],
        stemTG: tenGod(dStem, stem),
        branchTG: tenGod(dStem, hidden[0]),
        hidden: hidden,
        hiddenHanja: hidden.map(function (s) { return STEMS[s]; }).join('·'),
        hiddenKo: hidden.map(function (s) { return STEM_KO[s]; }).join('·')
      };
    }
    var pillars = {
      year: mkPillar('year', '연주', yStem, yBranch),
      month: mkPillar('month', '월주', mStem, mBranch),
      day: mkPillar('day', '일주', dStem, dBranch),
      hour: hasTime ? mkPillar('hour', '시주', hStem, hBranch) : null
    };
    var order = ['year', 'month', 'day'];
    if (hasTime) order.push('hour');
    var list = order.map(function (k) { return pillars[k]; });

    /* 오행 분포 (천간+지지 글자 기준) */
    var counts = [0, 0, 0, 0, 0];
    list.forEach(function (p) { counts[p.stemEl]++; counts[p.branchEl]++; });
    var totalChars = hasTime ? 8 : 6;
    var dmEl = STEM_EL[dStem];
    var minC = Math.min.apply(null, counts), maxC = Math.max.apply(null, counts);
    var mins = [], maxs = [];
    for (var e = 0; e < 5; e++) { if (counts[e] === minC) mins.push(e); if (counts[e] === maxC) maxs.push(e); }
    /* 부족 오행: 동점이면 일간을 생해 주는 인성(생조) 오행을 우선 */
    var lacking = mins[0];
    for (var k = 0; k < mins.length; k++) { if (GEN[mins[k]] === dmEl) { lacking = mins[k]; break; } }
    var excess = maxs[0];
    if (maxs.indexOf(lacking) !== -1) {
      for (var k2 = 0; k2 < 5; k2++) { if (counts[k2] === maxC && k2 !== lacking) { excess = k2; break; } }
    }

    /* 십성 분포 (천간 + 지지 본기) */
    var tgCounts = {};
    list.forEach(function (p) {
      tgCounts[p.stemTG] = (tgCounts[p.stemTG] || 0) + 1;
      tgCounts[p.branchTG] = (tgCounts[p.branchTG] || 0) + 1;
    });
    var tgTop = Object.keys(tgCounts).sort(function (a, b) { return tgCounts[b] - tgCounts[a]; });

    var lunarInfo = solarToLunar(sy, sm, sd);

    return {
      ok: true,
      solar: { y: sy, m: sm, d: sd, ymd: '' + sy + pad2(sm) + pad2(sd), text: sy + '년 ' + sm + '월 ' + sd + '일' },
      lunar: lunarInfo,
      lunarText: lunarInfo ? (lunarInfo.y + '년 ' + (lunarInfo.leap ? '윤' : '') + lunarInfo.m + '월 ' + lunarInfo.d + '일') : '',
      calendar: calendar,
      hasTime: hasTime, hour: hh, minute: mi,
      timeText: hasTime ? pad2(hh) + ':' + pad2(mi) : '시간 모름',
      gender: gender,
      sajuYear: sajuYear,
      pillars: pillars, list: list,
      dayMaster: { stem: dStem, hanja: STEMS[dStem], ko: STEM_KO[dStem], el: dmEl, elName: EL_NAME[dmEl], elHanja: EL_HANJA[dmEl], title: STEM_KO[dStem] + EL_NAME[dmEl] + ' 일간' },
      elements: {
        counts: counts, total: totalChars,
        pct: counts.map(function (c) { return Math.round((c / totalChars) * 100); }),
        lacking: lacking, lackingName: EL_NAME[lacking], lackingHanja: EL_HANJA[lacking],
        excess: excess, excessName: EL_NAME[excess], excessHanja: EL_HANJA[excess],
        lackingTie: mins.length > 1, excessTie: maxs.length > 1
      },
      tenGodCounts: tgCounts, tenGodTop: tgTop,
      birthMs: birthMsApprox
    };
  }

  /* ---------- 10년 대운 ---------- */
  function daeun(saju, todayYMD) {
    var yStem = saju.pillars.year.stem;
    var yangYear = (yStem % 2) === 0;
    var forward = (yangYear && saju.gender === 'male') || (!yangYear && saju.gender === 'female');
    var birthMs = saju.birthMs;
    var term = forward ? nextTerm(birthMs, saju.solar.y) : prevTerm(birthMs, saju.solar.y);
    var days = Math.abs(term.ms - birthMs) / DAY;
    var exact = days / 3;
    var startAge = Math.round(exact);
    if (startAge < 1) startAge = 1;
    var mStem = saju.pillars.month.stem, mBranch = saju.pillars.month.branch;
    var n0 = 0;
    for (var n = 0; n < 60; n++) { if (n % 10 === mStem && n % 12 === mBranch) { n0 = n; break; } }
    var dir = forward ? 1 : -1;
    var dStem = saju.pillars.day.stem;
    var lacking = saju.elements.lacking, excess = saju.elements.excess;
    var DB = (root.WF && root.WF.Data) ? root.WF.Data.TEN_GODS : null;
    var list = [];
    for (var i = 0; i < 10; i++) {
      var idx = mod(n0 + dir * (i + 1), 60);
      var stem = idx % 10, branch = idx % 12;
      var stemTG = tenGod(dStem, stem), branchTG = tenGod(dStem, HIDDEN[branch][0]);
      var rng = makeRng(saju.solar.ymd + '|' + (saju.hasTime ? saju.timeText : 'NT') + '|daeun|' + idx);
      var noise = randInt(rng, -5, 5);
      var w1 = DB ? DB[stemTG].weight : 0, w2 = DB ? DB[branchTG].weight : 0;
      var sEl = STEM_EL[stem], bEl = BRANCH_EL[branch];
      var score = 50 + w1 + w2 * 0.45;
      if (sEl === lacking) score += 10; else if (sEl === excess) score -= 6;
      if (bEl === lacking) score += 6; else if (bEl === excess) score -= 4;
      score = clamp(Math.round(score + noise), 22, 96);
      var yStart = saju.solar.y + startAge + i * 10;
      list.push({
        i: i, n: idx,
        stem: stem, branch: branch,
        hanja: STEMS[stem] + BRANCHES[branch], ko: STEM_KO[stem] + BRANCH_KO[branch],
        stemTG: stemTG, branchTG: branchTG,
        stemEl: sEl, branchEl: bEl,
        ageStart: startAge + i * 10, ageEnd: startAge + i * 10 + 9,
        yearStart: yStart, yearEnd: yStart + 9,
        score: score, highlight: null
      });
    }
    /* 전성기 하이라이트: 점수 상위 2개 (60점 이상일 때) */
    var ranked = list.slice().sort(function (a, b) { return b.score - a.score; });
    ranked.slice(0, 2).forEach(function (d, k) {
      if (d.score >= 62) {
        var isWealth = /재|식상/.test(d.stemTG) || d.stemTG === '정재' || d.stemTG === '편재' || d.stemTG === '식신' || d.stemTG === '상관';
        d.highlight = k === 0 ? (isWealth ? '재물 전성기' : '커리어 상승기') : '기운이 좋은 대운';
      }
    });
    /* 현재 나이·대운 (KST 기준) */
    var age = null, curIdx = -1;
    if (todayYMD) {
      var ty = +todayYMD.slice(0, 4), tm = +todayYMD.slice(4, 6), td = +todayYMD.slice(6, 8);
      age = ty - saju.solar.y;
      if (tm < saju.solar.m || (tm === saju.solar.m && td < saju.solar.d)) age -= 1;
      curIdx = age < startAge ? -1 : Math.floor((age - startAge) / 10);
      if (curIdx > list.length - 1) curIdx = list.length - 1;
    }
    var curD = (curIdx >= 0 && curIdx < list.length) ? list[curIdx] : null;
    var nextD = (curIdx + 1 >= 0 && curIdx + 1 < list.length) ? list[curIdx + 1] : null;
    var todayYear = todayYMD ? +todayYMD.slice(0, 4) : null;
    var yearsToNext = (curD && todayYear != null) ? Math.max(0, curD.yearEnd + 1 - todayYear) : null;
    return {
      forward: forward, directionLabel: forward ? '순행' : '역행',
      yangYear: yangYear,
      startAge: startAge, startAgeExact: Math.round(exact * 10) / 10,
      approx: !saju.hasTime,
      boundaryTermDays: Math.round(days * 10) / 10,
      currentAge: age, currentIndex: curIdx,
      currentYearStart: curD ? curD.yearStart : null,
      currentYearEnd: curD ? curD.yearEnd : null,
      nextChangeYear: curD ? curD.yearEnd + 1 : (list[0] ? list[0].yearStart : null),
      yearsToNextChange: yearsToNext,
      nextDaeun: nextD ? { i: nextD.i, hanja: nextD.hanja, ko: nextD.ko, yearStart: nextD.yearStart, yearEnd: nextD.yearEnd, ageStart: nextD.ageStart, ageEnd: nextD.ageEnd, stemTG: nextD.stemTG } : null,
      list: list
    };
  }

  /* ---------- 오늘의 재물운 (생년월일 + 오늘 날짜만으로 결정 — 항상 같은 점수) ---------- */
  function todayOf(todayYMD) {
    var y = +todayYMD.slice(0, 4), m = +todayYMD.slice(4, 6), d = +todayYMD.slice(6, 8);
    var dp = dayPillar(y, m, d);
    var t = {
      y: y, m: m, d: d, ymd: todayYMD, day: dp,
      ganjiHanja: STEMS[dp.stem] + BRANCHES[dp.branch],
      ganjiKo: STEM_KO[dp.stem] + BRANCH_KO[dp.branch],
      stemEl: STEM_EL[dp.stem], branchEl: BRANCH_EL[dp.branch]
    };
    /* 오늘의 연·월주 (절기 기준) */
    var noon = Date.UTC(y, m - 1, d, 12) - KST;
    var ipc = termMs(y, 1);
    var ty = noon < ipc ? y - 1 : y;
    var yS = mod(ty - 4, 10), yB = mod(ty - 4, 12);
    var pt = prevTerm(noon, y);
    var mB = (pt.monthIdx + 1) % 12;
    var mS = (((mod(yS, 5) * 2 + 2) % 10) + mod(mB - 2, 12)) % 10;
    t.yearGanji = STEMS[yS] + BRANCHES[yB];
    t.monthGanji = STEMS[mS] + BRANCHES[mB];
    t.fullGanji = STEMS[yS] + BRANCHES[yB] + '년 ' + STEMS[mS] + BRANCHES[mB] + '월 ' + STEMS[dp.stem] + BRANCHES[dp.branch] + '일';
    return t;
  }
  function weekdayKo(y, m, d) {
    var w = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
    return ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'][w];
  }

  function todayFortune(sajuLite, todayYMD) {
    var D = root.WF.Data;
    var t = todayOf(todayYMD);
    var dmStem = sajuLite.pillars.day.stem;
    var dmEl = STEM_EL[dmStem];
    var lacking = sajuLite.elements.lacking, excess = sajuLite.elements.excess;
    var rel = relationOf(t.stemEl, dmEl);
    var relBr = relationOf(t.branchEl, dmEl);
    var todayTG = tenGod(dmStem, t.day.stem);
    var todayBranchTG = tenGod(dmStem, HIDDEN[t.day.branch][0]);

    var W = { '재성': 12, '식상': 6, '인성': 8, '비겁': 0, '관성': -6 };
    var rng = makeRng(sajuLite.solar.ymd + '|' + todayYMD);
    var noise = randInt(rng, -14, 14);
    var score = 55 + W[rel];
    if (t.stemEl === lacking) score += 8; else if (t.stemEl === excess) score -= 6;
    if (t.branchEl === lacking) score += 5; else if (t.branchEl === excess) score -= 4;
    score = clamp(Math.round(score + noise), 18, 98);

    var tier = D.TIERS[D.TIERS.length - 1];
    for (var i = 0; i < D.TIERS.length; i++) { if (score >= D.TIERS[i].min) { tier = D.TIERS[i]; break; } }

    var incoming = pick(rng, D.INCOMING[rel]);
    var caution = pick(rng, D.CAUTION[excess]);
    var tip = pick(rng, D.TIPS[lacking]);
    var good = pick(rng, D.GOOD[lacking]);
    var avoid = pick(rng, D.AVOID[excess]);
    var summary = pick(rng, tier.summaries);

    /* 시간대별 타이밍: 관계·오행 보정 + 해시 */
    var base = (rel === '재성' || rel === '인성') ? 1 : (rel === '관성' ? -1 : 0);
    var levels = [];
    for (var s = 0; s < 3; s++) {
      var r = rng();
      var v = base + (r < 0.25 ? -1 : r > 0.72 ? 1 : 0) + (s === 1 && t.branchEl === lacking ? 1 : 0);
      if (t.stemEl === excess) v -= 1;
      if (t.branchEl === lacking && s === 2) v += 1;
      levels.push(clamp(Math.round(v) + 1, 0, 2));
    }
    if (levels[0] === levels[1] && levels[1] === levels[2]) {
      levels[Math.floor(rng() * 3)] = levels[0] === 2 ? 1 : 2;
    }
    var timing = levels.map(function (lv, idx) {
      return {
        name: D.TIMING.slots[idx].name, range: D.TIMING.slots[idx].range,
        level: lv, levelKey: D.TIMING.levels[lv].key, levelLabel: D.TIMING.levels[lv].label,
        color: D.TIMING.levels[lv].color, dots: D.TIMING.levels[lv].dots,
        text: D.TIMING.texts[idx][lv]
      };
    });
    var bestSlot = timing.reduce(function (a, b) { return b.level > a.level ? b : a; }, timing[0]);

    var el = D.ELEMENTS[lacking];
    var lucky = {
      color: el.colors[0], el: el,
      number: el.numbers[Math.floor(rng() * el.numbers.length) % el.numbers.length],
      direction: el.direction
    };

    /* v2: 오늘의 한 줄 명리 근거 (일간 × 오늘 일진 십성) */
    var stT = strength(sajuLite);
    var ysT = yongsin(sajuLite, stT);
    var DV = root.WF.DataV2 || {};
    var stance;
    if (t.stemEl === ysT.yongEl) stance = '오늘 일진의 기운이 용신과 같아, 내게 힘이 실리는 날이에요.';
    else if (t.stemEl === ysT.heeEl) stance = '오늘 일진의 기운이 희신과 같아, 편하게 받쳐 주는 날이에요.';
    else if (t.stemEl === ysT.giEl) stance = '오늘 일진의 기운이 기신과 겹쳐요. 지출과 무리한 결정은 한 박자 쉬어 가세요.';
    else stance = '오늘 일진의 기운은 용신과 기신 사이의 무난한 흐름이에요.';

    return {
      today: t, weekday: weekdayKo(t.y, t.m, t.d),
      dateText: t.y + '년 ' + t.m + '월 ' + t.d + '일 ' + weekdayKo(t.y, t.m, t.d),
      score: score, tier: tier, summary: summary,
      relation: rel, relationBranch: relBr,
      todayTG: todayTG, todayBranchTG: todayBranchTG,
      dayStemHanja: STEMS[t.day.stem], dayStemKo: STEM_KO[t.day.stem] + EL_NAME[STEM_EL[t.day.stem]],
      reason: (DV.TODAY_REASON && DV.TODAY_REASON[todayTG]) || '',
      reasonBranch: (DV.TODAY_REASON && DV.TODAY_REASON[todayBranchTG]) || '',
      stance: stance,
      lines: { incoming: incoming, caution: caution, tip: tip },
      good: good, avoid: avoid,
      timing: timing, bestSlot: bestSlot,
      lucky: lucky
    };
  }

  /* ---------- 2027 정미년 미리보기 ---------- */
  var TG_2027_W = { '정재': 16, '편재': 16, '식신': 10, '상관': 10, '정인': 7, '편인': 7, '정관': 3, '편관': 3, '비견': -2, '겁재': -2 };

  function monthPillar2027(year, month, dayStem) {
    var noonMs = Date.UTC(year, month - 1, 15, 12) - KST;
    var ipc = termMs(year, 1);
    var sy = noonMs < ipc ? year - 1 : year;
    var yS = mod(sy - 4, 10);
    var pt = prevTerm(noonMs, year);
    var mB = (pt.monthIdx + 1) % 12;
    var mS = (((mod(yS, 5) * 2 + 2) % 10) + mod(mB - 2, 12)) % 10;
    return { stem: mS, branch: mB, stemTG: tenGod(dayStem, mS), branchTG: tenGod(dayStem, HIDDEN[mB][0]), stemEl: STEM_EL[mS], branchEl: BRANCH_EL[mB] };
  }

  function year2027(saju) {
    var D = root.WF.Data;
    var dStem = saju.pillars.day.stem;
    var lacking = saju.elements.lacking, excess = saju.elements.excess;
    var yStem = 3, yBranch = 7; /* 2027 정미 */
    var tg = tenGod(dStem, yStem);
    var tgB = tenGod(dStem, HIDDEN[yBranch][0]);
    var rng = makeRng(saju.solar.ymd + '|2027');
    var score = 52 + TG_2027_W[tg];
    if (STEM_EL[yStem] === lacking) score += 6; else if (STEM_EL[yStem] === excess) score -= 4;
    if (BRANCH_EL[yBranch] === lacking) score += 6; else if (BRANCH_EL[yBranch] === excess) score -= 4;
    score = clamp(Math.round(score + randInt(rng, -10, 10)), 28, 95);

    var months = [];
    for (var m = 1; m <= 12; m++) {
      var mp = monthPillar2027(2027, m, dStem);
      var mr = makeRng(saju.solar.ymd + '|2027|' + m);
      var ms = 50 + TG_2027_W[mp.stemTG] * 0.9 + TG_2027_W[mp.branchTG] * 0.35;
      if (mp.stemEl === lacking) ms += 8; else if (mp.stemEl === excess) ms -= 5;
      if (mp.branchEl === lacking) ms += 6; else if (mp.branchEl === excess) ms -= 4;
      ms = clamp(Math.round(ms + randInt(mr, -8, 8)), 22, 96);
      months.push({
        m: m, stem: mp.stem, branch: mp.branch, hanja: STEMS[mp.stem] + BRANCHES[mp.branch],
        stemTG: mp.stemTG, branchTG: mp.branchTG, score: ms
      });
    }
    var sorted = months.slice().sort(function (a, b) { return b.score - a.score; });
    var best = sorted.slice(0, 2).sort(function (a, b) { return a.m - b.m; });
    var low = sorted[sorted.length - 1];
    var text = D.YEAR2027.byDayStem[dStem];

    return {
      year: 2027, stem: yStem, branch: yBranch, hanja: '丁未', ko: '정미',
      stemEl: STEM_EL[yStem], branchEl: BRANCH_EL[yBranch],
      tenGod: tg, tenGodBranch: tgB, score: score,
      text: text, months: months, best: best, low: low
    };
  }

  /* ═════════════════════ v2.0 심층 분석 엔진 ═════════════════════ */
  function genOf(el) { for (var e = 0; e < 5; e++) { if (GEN[e] === el) return e; } return -1; }
  function ctrlOf(el) { for (var e = 0; e < 5; e++) { if (CTRL[e] === el) return e; } return -1; }
  function groupOfTG(tg) {
    if (tg === '비견' || tg === '겁재') return '비겁';
    if (tg === '식신' || tg === '상관') return '식상';
    if (tg === '편재' || tg === '정재') return '재성';
    if (tg === '편관' || tg === '정관') return '관성';
    return '인성';
  }

  /* 십성 가중치 (천간 1.0, 지지 장간 본기 1.0 · 중기 0.45 · 여기 0.25) */
  function tgPoints(saju) {
    var dStem = saju.pillars.day.stem;
    var cat = { '비겁': 0, '식상': 0, '재성': 0, '관성': 0, '인성': 0 };
    var god = {};
    function add(tg, w) { god[tg] = (god[tg] || 0) + w; cat[groupOfTG(tg)] += w; }
    saju.list.forEach(function (p) {
      add(p.stemTG, 1);
      var hid = HIDDEN[p.branch], wts = [1, 0.45, 0.25];
      for (var i = 0; i < hid.length; i++) add(tenGod(dStem, hid[i]), wts[i]);
    });
    return { cat: cat, god: god, dmEl: STEM_EL[dStem] };
  }

  /* 신강·신약: 월지 득령 + 일지 득지 + 천간·지지 득세 가중치 */
  function strength(saju) {
    var DV = root.WF.DataV2 || {};
    var ST = DV.STRENGTH || {};
    var dmStem = saju.pillars.day.stem;
    var dmEl = STEM_EL[dmStem];
    var inEl = genOf(dmEl);
    var P = saju.pillars;
    var hasHour = !!P.hour;
    var W = hasHour
      ? { ys: 8, yb: 12, ms: 12, mb: 28, db: 16, hs: 8, hb: 12 }
      : { ys: 10, yb: 15, ms: 15, mb: 35, db: 25 };
    function stemF(el) { return (el === dmEl || el === inEl) ? 1 : 0; }
    function branchF(br) {
      var hid = HIDDEN[br], zw = [1, 0.45, 0.25], s = 0, tw = 0;
      for (var i = 0; i < hid.length; i++) { var w = zw[i] || 0.2; tw += w; if (STEM_EL[hid[i]] === dmEl || STEM_EL[hid[i]] === inEl) s += w; }
      return tw ? s / tw : 0;
    }
    var parts = [], support = 0, total = 0;
    function addPart(label, w, f) { parts.push({ label: label, weight: w, factor: Math.round(f * 100) / 100 }); total += w; support += w * f; }
    addPart('연간', W.ys, stemF(P.year.stemEl));
    addPart('연지', W.yb, branchF(P.year.branch));
    addPart('월간', W.ms, stemF(P.month.stemEl));
    addPart('월지', W.mb, branchF(P.month.branch));
    addPart('일지', W.db, branchF(P.day.branch));
    if (hasHour) { addPart('시간', W.hs, stemF(P.hour.stemEl)); addPart('시지', W.hb, branchF(P.hour.branch)); }
    var pct = total ? Math.round(support / total * 100) : 0;
    var keys = ['극신약', '신약', '중화', '신강', '극신강'];
    var level = '중화';
    for (var i = 0; i < keys.length; i++) { var s = ST[keys[i]]; if (s && pct >= s.min && pct <= s.max) { level = keys[i]; break; } }
    function mainSupports(br) { var h = HIDDEN[br][0]; return STEM_EL[h] === dmEl || STEM_EL[h] === inEl; }
    var deukryeong = mainSupports(P.month.branch);
    var deukji = mainSupports(P.day.branch);
    var spots = 0;
    if (stemF(P.year.stemEl) > 0.5) spots++;
    if (branchF(P.year.branch) > 0.5) spots++;
    if (stemF(P.month.stemEl) > 0.5) spots++;
    if (hasHour) { if (stemF(P.hour.stemEl) > 0.5) spots++; if (branchF(P.hour.branch) > 0.5) spots++; }
    var rootCount = 0;
    saju.list.forEach(function (p) { HIDDEN[p.branch].forEach(function (h) { if (STEM_EL[h] === dmEl) rootCount++; }); });
    var sd = ST[level] || { summary: '', badge: '', advice: '', color: '#A9791F' };
    return {
      pct: pct, level: level, levelKey: level, summary: sd.summary, badge: sd.badge, advice: sd.advice, color: sd.color,
      support: Math.round(support * 10) / 10, total: total, inEl: inEl, dmEl: dmEl,
      deukryeong: deukryeong, deukji: deukji, deukse: spots >= 3, supportSpots: spots,
      root: rootCount > 0, rootCount: rootCount, parts: parts
    };
  }

  /* 조후: 출생 월지 계절의 한난조습 */
  function climateOf(branch) {
    var seasons = [
      { idx: [11, 0, 1], el: 1, season: '겨울', note: '추운 겨울에 태어나 화(火)로 따뜻하게 덥혀 주는 기운이 필요해요.' },
      { idx: [2, 3, 4], el: 1, season: '봄', note: '봄에 태어나 아직 남은 한기를 화(火)로 데워 주면 좋아요.' },
      { idx: [5, 6, 7], el: 4, season: '여름', note: '더운 여름에 태어나 수(水)로 열을 식혀 주는 기운이 필요해요.' },
      { idx: [8, 9, 10], el: 4, season: '가을', note: '건조한 가을에 태어나 수(水)로 윤택을 더해 주면 좋아요.' }
    ];
    for (var i = 0; i < seasons.length; i++) if (seasons[i].idx.indexOf(branch) !== -1) return seasons[i];
    return seasons[0];
  }

  /* 용신·희신·기신 (억부 + 조후 반영) */
  function yongsin(saju, st) {
    var DV = root.WF.DataV2 || {};
    var RD = DV.ROLE_DESC || {};
    var dmEl = st.dmEl, inEl = st.inEl;
    var sameEl = dmEl, outEl = GEN[dmEl], wealthEl = CTRL[dmEl], officerEl = ctrlOf(dmEl);
    var pts = tgPoints(saju);
    var cat = pts.cat;
    var counts = saju.elements.counts;
    var clim = climateOf(saju.pillars.month.branch);
    var climateEl = clim.el;
    var strong = st.level === '신강' || st.level === '극신강';
    var weak = st.level === '신약' || st.level === '극신약';
    var yongEl, heeEl, giEl, mode;
    var reasons = [];
    if (strong) {
      mode = '억부';
      if (cat['관성'] >= 1.2) { yongEl = officerEl; heeEl = wealthEl; }
      else if (cat['식상'] >= 1.0) { yongEl = outEl; heeEl = wealthEl; }
      else { yongEl = wealthEl; heeEl = outEl; }
      giEl = (cat['인성'] >= cat['비겁']) ? inEl : sameEl;
      reasons.push('일간이 ' + st.level + '(' + st.pct + '%)으로 기운이 넘쳐요. 그래서 나를 눌러 주거나 쓰임새로 흘려보내는 기운을 용신으로 잡았어요.');
    } else if (weak) {
      mode = '억부';
      yongEl = inEl; heeEl = sameEl;
      var drains = [['식상', outEl], ['재성', wealthEl], ['관성', officerEl]].sort(function (a, b) { return cat[b[0]] - cat[a[0]]; });
      giEl = drains[0][1];
      reasons.push('일간이 ' + st.level + '(' + st.pct + '%)으로 받쳐 주는 기운이 모자라요. 나를 생해 주는 인성과 나를 닮은 비겁을 용신·희신으로 잡았어요.');
    } else {
      mode = '조후';
      if (counts[climateEl] <= 2) { yongEl = climateEl; }
      else {
        var minC = Math.min.apply(null, counts), cand = [];
        for (var e = 0; e < 5; e++) if (counts[e] === minC) cand.push(e);
        yongEl = cand.indexOf(climateEl) !== -1 ? climateEl : cand[0];
      }
      heeEl = genOf(yongEl);
      giEl = saju.elements.excess;
      reasons.push('일간이 중화(균형)라 어느 쪽으로도 치우치지 않았어요. 그래서 계절의 온도와 부족한 기운을 저울질해 용신을 잡았어요.');
    }
    function roleOf(el) {
      if (el === sameEl) return '비겁';
      if (el === outEl) return '식상';
      if (el === wealthEl) return '재성';
      if (el === officerEl) return '관성';
      return '인성';
    }
    var yongRole = roleOf(yongEl), heeRole = roleOf(heeEl), giRole = roleOf(giEl);
    var yN = EL_NAME[yongEl], hN = EL_NAME[heeEl], gN = EL_NAME[giEl];
    if (strong) {
      reasons.push('용신은 ' + yN + '(' + EL_HANJA[yongEl] + ') ' + yongRole + ' — ' + (RD[yongRole] || '') + ' 희신은 ' + hN + '(' + EL_HANJA[heeEl] + ') ' + heeRole + '으로, 용신을 받쳐 주는 기운이에요.');
      reasons.push('반대로 내 기운을 더 불어 주는 ' + gN + '(' + EL_HANJA[giEl] + ') ' + giRole + '은 기신이에요. 이미 넘치는 쪽이라 더 키우지 않는 게 좋아요.');
    } else if (weak) {
      reasons.push('용신은 ' + yN + '(' + EL_HANJA[yongEl] + ') ' + yongRole + ' — ' + (RD[yongRole] || '') + ' 희신은 ' + hN + '(' + EL_HANJA[heeEl] + ') ' + heeRole + '으로, 용신과 함께 나를 받쳐 줘요.');
      reasons.push('기신은 ' + gN + '(' + EL_HANJA[giEl] + ') ' + giRole + ' — 내 기운을 빼 가는 쪽이라, 이 기운이 들어오는 해에는 지출과 무리를 줄이는 게 좋아요.');
    } else {
      reasons.push('용신은 ' + yN + '(' + EL_HANJA[yongEl] + ') ' + yongRole + ' — ' + (RD[yongRole] || '') + ' 희신은 ' + hN + '(' + EL_HANJA[heeEl] + ') ' + heeRole + '으로, 용신을 도와주는 기운이에요.');
      reasons.push('기신은 ' + gN + '(' + EL_HANJA[giEl] + ') ' + giRole + ' — 이미 파랗게 넘치는 기운이라 더 채우지 않는 게 좋아요.');
    }
    var climLine;
    if (climateEl === yongEl || climateEl === heeEl) climLine = '출생 월은 ' + clim.season + ' — 조후로도 ' + EL_NAME[climateEl] + '(' + EL_HANJA[climateEl] + ')가 잘 맞아, 용신의 힘을 더해 줘요.';
    else if (climateEl === giEl) climLine = '출생 월은 ' + clim.season + ' — 조후로 ' + EL_NAME[climateEl] + '(' + EL_HANJA[climateEl] + ')가 살짝 필요하지만 기신과 겹쳐요. 과하게 쓰지 말고 온기 정도로만 곁들이세요.';
    else climLine = '출생 월은 ' + clim.season + ' — 조후로는 ' + EL_NAME[climateEl] + '(' + EL_HANJA[climateEl] + ')를 살짝 곁들이면 더 좋아요.';
    reasons.push(climLine);
    return {
      mode: mode, strong: strong, weak: weak,
      dmEl: dmEl, inEl: inEl, outEl: outEl, wealthEl: wealthEl, officerEl: officerEl, sameEl: sameEl,
      yongEl: yongEl, heeEl: heeEl, giEl: giEl,
      yongRole: yongRole, heeRole: heeRole, giRole: giRole,
      climateEl: climateEl, climateSeason: clim.season, climateNote: clim.note,
      summary: '용신 ' + yN + '(' + EL_HANJA[yongEl] + ') · 희신 ' + hN + '(' + EL_HANJA[heeEl] + ') · 기신 ' + gN + '(' + EL_HANJA[giEl] + ')',
      reasons: reasons
    };
  }

  /* 격국·십성 재물 패턴 */
  function wealthPattern(saju, st, ys) {
    var DV = root.WF.DataV2 || {};
    var pts = tgPoints(saju);
    var cat = pts.cat, god = pts.god;
    var dStem = saju.pillars.day.stem;
    var mb = saju.pillars.month.branch;
    var geukGod = tenGod(dStem, HIDDEN[mb][0]);
    var geukName = (DV.GEUKGUK_NAME && DV.GEUKGUK_NAME[geukGod]) || geukGod;
    var total = 0;
    ['비겁', '식상', '재성', '관성', '인성'].forEach(function (k) { total += cat[k]; });
    var catPct = {};
    ['비겁', '식상', '재성', '관성', '인성'].forEach(function (k) { catPct[k] = total ? Math.round(cat[k] / total * 100) : 0; });
    var weak = st.level === '신약' || st.level === '극신약';
    var patKey;
    if (weak && cat['재성'] >= 1.5 && cat['재성'] >= cat['비겁'] + cat['인성']) patKey = '재다신약';
    else if (cat['비겁'] >= 2.0 && cat['재성'] >= 1.0) patKey = '비겁쟁재';
    else if (cat['식상'] >= 1.5 && cat['재성'] >= 0.9) patKey = '식상생재';
    else if (cat['관성'] >= 1.2 && cat['인성'] >= 1.2) patKey = '관인상생';
    else if (cat['재성'] >= 1.5 && (god['편재'] || 0) > 0 && (god['정재'] || 0) > 0) patKey = '재성혼잡';
    else {
      var map = { '비견': '건록격', '겁재': '양인격', '식신': '식신격', '상관': '상관격', '편재': '편재격', '정재': '정재격', '편관': '편관격', '정관': '정관격', '편인': '편인격', '정인': '정인격' };
      patKey = map[geukGod] || '정재격';
    }
    var order = ['비겁', '식상', '재성', '관성', '인성'].slice().sort(function (a, b) { return cat[b] - cat[a]; });
    return {
      geukGod: geukGod, geukName: geukName, patKey: patKey,
      pattern: (DV.PATTERNS && DV.PATTERNS[patKey]) || null,
      cat: cat, catPct: catPct, god: god, strongest: order[0], order: order
    };
  }

  /* 향후 10년 세운 (2027~2036) */
  function seun(saju, st, ys, da, fromYear, toYear) {
    var DV = root.WF.DataV2 || {};
    var D = root.WF.Data;
    var from = fromYear || 2027, to = toYear || 2036;
    var dStem = saju.pillars.day.stem;
    var dmEl = st.dmEl;
    var strong = st.level === '신강' || st.level === '극신강';
    var weak = st.level === '신약' || st.level === '극신약';
    function tgW(tg) {
      var g = groupOfTG(tg);
      if (strong) return { '비겁': -4, '식상': 7, '재성': 8, '관성': 5, '인성': -3 }[g];
      if (weak) return { '비겁': 4, '식상': -1, '재성': 1, '관성': -5, '인성': 8 }[g];
      return { '비겁': 0, '식상': 5, '재성': 7, '관성': 2, '인성': 5 }[g];
    }
    function elBonus(el) {
      if (el === ys.yongEl) return 10;
      if (el === ys.heeEl) return 7;
      if (el === ys.giEl) return -9;
      return 0;
    }
    function relKey(el) {
      if (el === ys.yongEl) return 'yong';
      if (el === ys.heeEl) return 'hee';
      if (el === ys.giEl) return 'gi';
      return 'other';
    }
    var list = [];
    for (var y = from; y <= to; y++) {
      var stem = mod(y - 4, 10), branch = mod(y - 4, 12);
      var tg = tenGod(dStem, stem), tgB = tenGod(dStem, HIDDEN[branch][0]);
      var sEl = STEM_EL[stem], bEl = BRANCH_EL[branch];
      var dCover = null;
      for (var k = 0; k < da.list.length; k++) { if (y >= da.list[k].yearStart && y <= da.list[k].yearEnd) { dCover = da.list[k]; break; } }
      var dBonus = 0;
      if (dCover) dBonus = elBonus(dCover.stemEl) * 0.35 + elBonus(dCover.branchEl) * 0.25;
      var rng = makeRng(saju.solar.ymd + '|seun|' + y);
      var noise = randInt(rng, -4, 4);
      var raw = 50 + tgW(tg) + tgW(tgB) * 0.55 + elBonus(sEl) + elBonus(bEl) * 0.6 + dBonus + noise;
      var score = clamp(Math.round(raw), 25, 96);
      var levelKey = score >= 72 ? 'high' : (score >= 50 ? 'mid' : 'low');
      var lv = DV.SEUN_LEVEL ? DV.SEUN_LEVEL[levelKey] : { label: '', line: '' };
      var tgData = (DV.SEUN_TG && DV.SEUN_TG[tg]) || { keyword: tg, line: '' };
      var rel = relKey(sEl), relB = relKey(bEl);
      var RN = DV.REL_NOTE || {};
      var detail = y + '년 ' + STEMS[stem] + BRANCHES[branch] + '(' + STEM_KO[stem] + BRANCH_KO[branch] + ')년 — ' + saju.dayMaster.ko + saju.dayMaster.elName + ' 일간에게 ' + tg + '이 들어오는 해예요. ' + tgData.line + ' ' +
        '천간 기운(' + EL_NAME[sEl] + ')은 ' + (RN[rel] || '') + ' 지지 기운(' + tgB + ')은 ' + (RN[relB] || '') + ' ' + lv.line;
      list.push({
        year: y, stem: stem, branch: branch,
        hanja: STEMS[stem] + BRANCHES[branch], ko: STEM_KO[stem] + BRANCH_KO[branch],
        stemEl: sEl, branchEl: bEl, tg: tg, tgB: tgB,
        keyword: tgData.keyword, score: score, levelKey: levelKey, levelLabel: lv.label,
        detail: detail, daeunKo: dCover ? dCover.ko : '', daeunHanja: dCover ? dCover.hanja : '',
        isDaeunStart: dCover ? (dCover.yearStart === y) : false
      });
    }
    var sorted = list.slice().sort(function (a, b) { return b.score - a.score; });
    var golden = sorted.slice(0, 2).map(function (x) { return x.year; }).sort(function (a, b) { return a - b; });
    var cautionY = sorted[sorted.length - 1].year;
    /* 전환 해: 68점 이상으로 처음 올라서는 해, 없으면 가장 많이 오른 해 */
    var transition = null, trReason = '';
    for (var i = 0; i < list.length; i++) {
      if (list[i].score >= 68 && (i === 0 || list[i - 1].score < 68)) {
        transition = list[i].year;
        trReason = list[i].year + '년 ' + list[i].hanja + '(' + list[i].ko + ')년부터 재물 지수가 68점을 넘어서요. ' + list[i].tg + ' 기운과 ' + EL_NAME[list[i].stemEl] + ' 기운이 함께 들어와 흐름이 살아지는 해예요.';
        break;
      }
    }
    if (transition == null) {
      var bestDelta = -999, bestY = list[0].year;
      for (var j = 1; j < list.length; j++) { var dl = list[j].score - list[j - 1].score; if (dl > bestDelta) { bestDelta = dl; bestY = list[j].year; } }
      transition = bestY;
      trReason = bestY + '년부터 전년보다 재물 흐름이 ' + bestDelta + '점 올라서는 해예요.';
    }
    var changes = list.filter(function (x) { return x.isDaeunStart; });
    return {
      list: list, golden: golden, caution: cautionY,
      transition: transition, transitionReason: trReason,
      daeunChanges: changes,
      avg: Math.round(list.reduce(function (a, b) { return a + b.score; }, 0) / list.length)
    };
  }

  /* 돈 버는 방식 비율 + 직업·업종·부업 Top 5 */
  function jobProfile(saju, st, ys, pat) {
    var DV = root.WF.DataV2 || {};
    var c = pat.cat, god = pat.god;
    var strong = st.level === '신강' || st.level === '극신강';
    var weak = st.level === '신약' || st.level === '극신약';
    var job = 10 + c['관성'] * 7 + c['인성'] * 4 + (god['정재'] || 0) * 3 + (ys.yongRole === '관성' ? 6 : 0) + (ys.yongRole === '인성' ? 4 : 0) + (weak ? 3 : 0);
    var biz = 8 + c['재성'] * 6 + (god['편재'] || 0) * 5 + c['비겁'] * 4 + (strong ? 4 : 0) + (ys.yongRole === '재성' ? 6 : 0);
    var free = 8 + c['식상'] * 6 + (god['상관'] || 0) * 3 + (god['편인'] || 0) * 2 + (ys.yongRole === '식상' ? 6 : 0);
    var asset = 8 + (god['정재'] || 0) * 5 + c['인성'] * 5 + (god['편재'] || 0) * 3 + c['재성'] * 3 + (ys.yongRole === '재성' ? 4 : 0);
    var raw = { job: Math.max(6, job), biz: Math.max(6, biz), free: Math.max(6, free), asset: Math.max(6, asset) };
    var sum = raw.job + raw.biz + raw.free + raw.asset;
    var order = (DV.MONEY_STYLE_ORDER || ['job', 'biz', 'free', 'asset']);
    var items = order.map(function (k) {
      var st2 = (DV.MONEY_STYLE && DV.MONEY_STYLE[k]) || { label: k, desc: '' };
      return { key: k, label: st2.label, desc: st2.desc, pct: Math.round(raw[k] / sum * 100) };
    });
    /* 합계 100 보정 */
    var diff = 100 - items.reduce(function (a, b) { return a + b.pct; }, 0);
    if (diff !== 0) {
      var topI = 0; for (var t = 1; t < items.length; t++) if (items[t].pct > items[topI].pct) topI = t;
      items[topI].pct += diff;
    }
    var jobs = [];
    function push(item, why) {
      if (!item) return;
      if (jobs.some(function (j) { return j.title === item.title; })) return;
      jobs.push({ rank: jobs.length + 1, title: item.title, kind: item.kind || '직무', desc: item.desc, why: why });
    }
    var yJ = (DV.JOBS && DV.JOBS[ys.yongEl]) || [];
    var hJ = (DV.JOBS && DV.JOBS[ys.heeEl]) || [];
    push(yJ[0], '용신 ' + EL_NAME[ys.yongEl] + '의 기운 — 가장 잘 맞는 업종');
    push(yJ[1], '용신 ' + EL_NAME[ys.yongEl] + '의 기운 — 두 번째 업종');
    push(hJ[0], '희신 ' + EL_NAME[ys.heeEl] + '의 기운 — 편하게 받쳐 주는 분야');
    var tgj = DV.TG_JOBS && DV.TG_JOBS[pat.strongest];
    if (tgj) push({ title: tgj.title, kind: '직무', desc: tgj.desc }, '가장 강한 십성 ' + pat.strongest + '의 분야');
    if (pat.pattern) push({ title: pat.pattern.sideJob, kind: '부업', desc: '재물 패턴 ‘' + pat.pattern.name + '’에 맞춘 부업' }, '내 돈 구조에 맞춘 부업');
    return { items: items, top: items.slice().sort(function (a, b) { return b.pct - a.pct; })[0], jobs: jobs.slice(0, 5) };
  }

  /* 사는 환경 (풍수) + 집 안 조언 */
  function environment(saju, st, ys) {
    var DV = root.WF.DataV2 || {};
    var AFF = {
      water: [0.25, 0.15, 0.15, 0.45, 1.0],
      forest: [1.0, 0.2, 0.2, 0.15, 0.3],
      city: [0.15, 1.0, 0.25, 0.45, 0.15],
      suburb: [0.3, 0.15, 1.0, 0.4, 0.15]
    };
    var ENV_EL = { water: 4, forest: 0, city: 1, suburb: 2 };
    var order = DV.ENVIRONMENT_ORDER || ['water', 'forest', 'city', 'suburb'];
    var list = order.map(function (key) {
      var a = AFF[key];
      var score = 30 + 40 * a[ys.yongEl] + 16 * a[ys.heeEl] - 18 * a[ys.giEl] + 10 * a[st.dmEl] + (key === 'suburb' ? 4 : 0);
      score = clamp(Math.round(score), 15, 96);
      var env = (DV.ENVIRONMENTS && DV.ENVIRONMENTS[key]) || { name: key, hanja: '', tagline: '', vibe: '', neighborhoods: '', livingTip: '' };
      var eEl = ENV_EL[key];
      var reason;
      if (eEl === ys.yongEl) reason = '용신 ' + EL_NAME[eEl] + '(' + EL_HANJA[eEl] + ')의 기운이 가득한 곳이라 가장 잘 맞아요.';
      else if (eEl === ys.heeEl) reason = '희신 ' + EL_NAME[eEl] + '(' + EL_HANJA[eEl] + ')의 기운이 편하게 받쳐 주는 곳이에요.';
      else if (eEl === ys.giEl) reason = '기신 ' + EL_NAME[eEl] + '(' + EL_HANJA[eEl] + ')의 기운이 강해 오래 머물면 지칠 수 있어요.';
      else reason = '무난히 지낼 수 있는 곳이에요. 용신 ' + EL_NAME[ys.yongEl] + '의 기운이 곁들면 더 좋아요.';
      return { key: key, name: env.name, hanja: env.hanja, tagline: env.tagline, vibe: env.vibe, neighborhoods: env.neighborhoods, livingTip: env.livingTip, pct: score, reason: reason, el: eEl, isBest: false };
    });
    var best = list.slice().sort(function (a, b) { return b.pct - a.pct; })[0];
    best.isBest = true;
    var fs = (DV.FENGSHUI && DV.FENGSHUI[ys.yongEl]) || {};
    return { list: list.slice().sort(function (a, b) { return b.pct - a.pct; }), best: best, house: fs };
  }

  /* 돈을 부르는 귀인 띠·유형 + 조심할 거래 */
  function noble(saju, st, ys, pat) {
    var DV = root.WF.DataV2 || {};
    var dStem = saju.pillars.day.stem;
    var che = (DV.CHEONEUL && DV.CHEONEUL[dStem]) || [];
    var sam = (DV.SAMHAP && DV.SAMHAP[ys.yongEl]) || [];
    var map = {};
    che.forEach(function (b) { if (!map[b]) map[b] = { branch: b, kinds: [] }; if (map[b].kinds.indexOf('천을귀인') === -1) map[b].kinds.push('천을귀인'); });
    sam.forEach(function (b) { if (!map[b]) map[b] = { branch: b, kinds: [] }; if (map[b].kinds.indexOf('용신 삼합') === -1) map[b].kinds.push('용신 삼합'); });
    var animals = Object.keys(map).map(Number).sort(function (a, b) { return a - b; }).map(function (b) {
      return { branch: b, hanja: BRANCHES[b], animal: (DV.ANIMALS && DV.ANIMALS[b]) || '', kinds: map[b].kinds };
    });
    var types = [];
    var acc = [];
    ['비겁', '식상', '재성', '관성', '인성'].forEach(function (k) { if (pat.cat[k] > 0) acc.push(k); });
    acc.sort(function (a, b) { return pat.cat[b] - pat.cat[a]; });
    acc.slice(0, 2).forEach(function (k) {
      var t = DV.NOBLE_TYPES && DV.NOBLE_TYPES[k];
      if (t) types.push({ cat: k, who: t.who, style: t.style, tip: t.tip });
    });
    var caut = (DV.CAUTION_DEAL && DV.CAUTION_DEAL[ys.giEl]) || [];
    return { animals: animals, types: types, cautionDeal: caut, giEl: ys.giEl };
  }

  /* ═════════════════════ v3.0 매일 리텐션 엔진 ═════════════════════ */
  function addDaysYMD(ymd, delta) {
    var y = +ymd.slice(0, 4), m = +ymd.slice(4, 6), d = +ymd.slice(6, 8);
    var dt = new Date(Date.UTC(y, m - 1, d + delta));
    return '' + dt.getUTCFullYear() + pad2(dt.getUTCMonth() + 1) + pad2(dt.getUTCDate());
  }
  function shortWeekday(y, m, d) {
    return ['일', '월', '화', '수', '목', '금', '토'][new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  }
  function cardTierOf(score) {
    var DV3 = root.WF.DataV3 || {};
    var CT = DV3.CARD_TIERS || {};
    if (score >= 72) return CT.high || { key: 'high', label: '흐름이 좋아요' };
    if (score >= 50) return CT.mid || { key: 'mid', label: '무난해요' };
    return CT.low || { key: 'low', label: '한 박자 쉬어요' };
  }
  /* 오늘 일진(천간·지지)과 내 원국(연·월·일·시)의 합·충 */
  function interactionsOf(sajuLite, dayGanji) {
    var stemHap = false, branchHap = false, branchChung = false;
    (sajuLite.list || []).forEach(function (p) {
      if (p.stem !== dayGanji.stem && Math.abs(p.stem - dayGanji.stem) === 5) stemHap = true;
      if (p.branch !== dayGanji.branch) {
        if ((p.branch + dayGanji.branch) % 12 === 1) branchHap = true;
        if (Math.abs(p.branch - dayGanji.branch) === 6) branchChung = true;
      }
    });
    return { stemHap: stemHap, branchHap: branchHap, branchChung: branchChung };
  }

  /* 오늘의 행운 한 장 — 날짜·생일 시드 고정 (하루 1회 뽑기 카드) */
  function luckyCardOf(sajuLite, ymd) {
    var DV3 = root.WF.DataV3 || {};
    var t = todayOf(ymd);
    var stT = strength(sajuLite);
    var ysT = yongsin(sajuLite, stT);
    var el = t.stemEl;
    var toneKey = el === ysT.yongEl ? 'yong' : (el === ysT.heeEl ? 'hee' : (el === ysT.giEl ? 'gi' : 'other'));
    var T = (DV3.TONE && DV3.TONE[toneKey]) || { key: toneKey, label: '', badge: '', line: '' };
    var deck = (DV3.LUCKY_CARDS && DV3.LUCKY_CARDS[el]) || { keywords: [{ word: '', desc: '' }], actions: [''], avoids: [''] };
    var rng = makeRng(sajuLite.solar.ymd + '|v3card|' + ymd);
    var k = deck.keywords[Math.floor(rng() * deck.keywords.length) % deck.keywords.length];
    var a = deck.actions[Math.floor(rng() * deck.actions.length) % deck.actions.length];
    var v = deck.avoids[Math.floor(rng() * deck.avoids.length) % deck.avoids.length];
    return {
      ymd: ymd, element: el, elementName: EL_NAME[el], elementHanja: EL_HANJA[el],
      tone: toneKey, toneLabel: T.label, toneBadge: T.badge, toneLine: T.line,
      keyword: k.word, keywordDesc: k.desc, action: a, avoid: v,
      dateText: t.y + '년 ' + t.m + '월 ' + t.d + '일 ' + weekdayKo(t.y, t.m, t.d),
      ganjiHanja: t.ganjiHanja, ganjiKo: t.ganjiKo
    };
  }

  /* v3: 하루치 4대 운세 카드(종합·애정·건강·직장) + 재물운 게이지(기존 점수 보존) */
  function dayV3(sajuLite, ymd) {
    var DV3 = root.WF.DataV3 || {};
    var f = todayFortune(sajuLite, ymd);
    var t = f.today;
    var stT = strength(sajuLite);
    var ysT = yongsin(sajuLite, stT);
    var lacking = sajuLite.elements.lacking, excess = sajuLite.elements.excess;
    var tgS = f.todayTG, tgB = f.todayBranchTG;
    var gS = groupOfTG(tgS), gB = groupOfTG(tgB);
    var ix = interactionsOf(sajuLite, t.day);
    function elBonus(el) {
      if (el === ysT.yongEl) return 8;
      if (el === ysT.heeEl) return 5;
      if (el === ysT.giEl) return -7;
      return 0;
    }
    var ebS = elBonus(t.stemEl), ebB = elBonus(t.branchEl);
    /* 애정·대인운: 내 배우자 성(남=재성 기운, 여=관성 기운)이 일진에 들어오면 + */
    var loveEl = sajuLite.gender === 'female' ? ysT.officerEl : ysT.wealthEl;
    var loveStar = 0;
    if (t.stemEl === loveEl) loveStar += 5;
    if (t.branchEl === loveEl) loveStar += 3;
    var W = {
      love: { '비겁': 3, '식상': 6, '재성': 4, '관성': 1, '인성': 6 },
      health: { '비겁': 3, '식상': 2, '재성': -1, '관성': -3, '인성': 5 },
      work: { '비겁': -1, '식상': 6, '재성': 5, '관성': 6, '인성': 5 }
    };
    function noiseOf(key) {
      return randInt(makeRng(sajuLite.solar.ymd + '|v3|' + ymd + '|' + key), -9, 9);
    }
    var loveRaw = 56 + W.love[gS] + W.love[gB] * 0.6 + (ebS + ebB * 0.6) * 0.7 + loveStar +
      (ix.stemHap ? 4 : 0) + (ix.branchHap ? 6 : 0) - (ix.branchChung ? 7 : 0);
    var healthRaw = 56 + W.health[gS] + W.health[gB] * 0.6 + (ebS + ebB * 0.6) * 0.6 +
      (t.stemEl === excess ? -5 : 0) + (t.stemEl === lacking ? 5 : 0) +
      (t.branchEl === excess ? -3 : 0) + (t.branchEl === lacking ? 4 : 0) +
      (ix.branchHap ? 3 : 0) - (ix.branchChung ? 8 : 0);
    var workRaw = 56 + W.work[gS] + W.work[gB] * 0.6 + (ebS + ebB * 0.6) * 0.8 +
      (ix.stemHap ? 3 : 0) + (ix.branchHap ? 5 : 0) - (ix.branchChung ? 6 : 0);
    var love = clamp(Math.round(loveRaw + noiseOf('love')), 20, 97);
    var health = clamp(Math.round(healthRaw + noiseOf('health')), 20, 97);
    var work = clamp(Math.round(workRaw + noiseOf('work')), 20, 97);
    var wealth = f.score;
    var overall = clamp(Math.round(wealth * 0.35 + love * 0.2 + health * 0.2 + work * 0.25), 20, 97);
    var scores = { overall: overall, love: love, health: health, work: work };
    var cards = (DV3.CARD_META || []).map(function (m) {
      var sc = scores[m.key];
      var tier = cardTierOf(sc);
      var pool = (DV3.ADVICE && DV3.ADVICE[m.key] && DV3.ADVICE[m.key][tier.key]) || [''];
      var rngA = makeRng(sajuLite.solar.ymd + '|v3adv|' + ymd + '|' + m.key);
      var line = pool[Math.floor(rngA() * pool.length) % pool.length];
      return { key: m.key, label: m.label, short: m.short, sub: m.sub, score: sc, tierKey: tier.key, tierLabel: tier.label, line: line };
    });
    var byKey = {};
    cards.forEach(function (c) { byKey[c.key] = c; });
    return {
      ymd: ymd, fortune: f, cards: cards, byKey: byKey, interactions: ix,
      luckyCard: luckyCardOf(sajuLite, ymd)
    };
  }

  /* 향후 7일 미니 재물운 스트립 (오늘부터 6일 뒤까지) */
  function weekStrip(sajuLite, todayYMD) {
    var days = [], bestIdx = 0, worstIdx = 0;
    for (var i = 0; i < 7; i++) {
      var ymd = addDaysYMD(todayYMD, i);
      var f = todayFortune(sajuLite, ymd);
      var t = f.today;
      days.push({
        offset: i, ymd: ymd, y: t.y, m: t.m, d: t.d,
        wd: shortWeekday(t.y, t.m, t.d), wdKo: f.weekday,
        ganjiHanja: t.ganjiHanja, ganjiKo: t.ganjiKo,
        score: f.score, tierKey: f.tier.key, tierLabel: f.tier.label
      });
      if (f.score > days[bestIdx].score) bestIdx = i;
      if (f.score < days[worstIdx].score) worstIdx = i;
    }
    return { days: days, bestIdx: bestIdx, worstIdx: worstIdx, best: days[bestIdx], worst: days[worstIdx] };
  }

  /* 스레드·카톡 공유용 담백한 1줄 결과 문구 */
  function oneLineOf(v3) {
    var f = v3.fortune, c = v3.byKey || {}, k = v3.luckyCard || {};
    var t = f.today;
    return t.m + '/' + t.d + '(' + shortWeekday(t.y, t.m, t.d) + ') ' + t.ganjiHanja + '일 · 재물운 ' + f.score + '점(' + f.tier.label + ')' +
      ' · 종합 ' + (c.overall ? c.overall.score : '-') + ' · 애정 ' + (c.love ? c.love.score : '-') +
      ' · 건강 ' + (c.health ? c.health.score : '-') + ' · 직장 ' + (c.work ? c.work.score : '-') +
      (k.keyword ? ' | 오늘의 키워드 ‘' + k.keyword + '’' : '') + ' — 재물운 행운아이템';
  }

  /* ---------- 오늘(KST) 날짜 문자열 ---------- */
  function kstTodayYMD(now) {
    var d = now ? new Date(now.getTime() + KST) : new Date(Date.now() + KST);
    return '' + d.getUTCFullYear() + pad2(d.getUTCMonth() + 1) + pad2(d.getUTCDate());
  }
  function prettyYMD(ymd) {
    return ymd.slice(0, 4) + '.' + ymd.slice(4, 6) + '.' + ymd.slice(6, 8);
  }

  root.WF = root.WF || {};
  root.WF.Saju = {
    STEMS: STEMS, STEM_KO: STEM_KO, BRANCHES: BRANCHES, BRANCH_KO: BRANCH_KO,
    STEM_EL: STEM_EL, BRANCH_EL: BRANCH_EL, EL_NAME: EL_NAME, EL_HANJA: EL_HANJA, EL_KEY: EL_KEY,
    GEN: GEN, CTRL: CTRL, HIDDEN: HIDDEN,
    analyze: analyze, daeun: daeun, todayFortune: todayFortune, todayOf: todayOf,
    year2027: year2027, tenGod: tenGod, relationOf: relationOf,
    dayPillar: dayPillar, solarToLunar: solarToLunar, lunarToSolar: lunarToSolar,
    kstTodayYMD: kstTodayYMD, prettyYMD: prettyYMD, weekdayKo: weekdayKo,
    strength: strength, yongsin: yongsin, wealthPattern: wealthPattern, seun: seun,
    jobProfile: jobProfile, environment: environment, noble: noble, tgPoints: tgPoints, climateOf: climateOf,
    addDaysYMD: addDaysYMD, shortWeekday: shortWeekday, cardTierOf: cardTierOf, interactionsOf: interactionsOf,
    luckyCardOf: luckyCardOf, dayV3: dayV3, weekStrip: weekStrip, oneLineOf: oneLineOf,
    _hash: makeRng
  };
})(typeof window !== 'undefined' ? window : globalThis);
