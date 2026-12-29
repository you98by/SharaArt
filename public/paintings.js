(() => {
  'use strict';

  const SIZE = 200;

  const FREE_PALETTE = [
    '#1b1b20',
    '#faf8f2',
    '#d9322a',
    '#f28729',
    '#f5cb2f',
    '#3ea647',
    '#3ba7e0',
    '#2752b5',
    '#8a48c7',
    '#8a522a',
  ];

  const STUDIO_PALETTE = [
    '#18181b', '#ffffff', '#94a3b8', '#ef4444',
    '#f97316', '#eab308', '#84cc16', '#16a34a',
    '#06b6d4', '#2563eb', '#7c3aed', '#ec4899',
    '#92400e', '#d6b494', '#1e3a5f', '#7f1d1d',
  ];

  const BRUSH_STYLES = [
    { id: 'pixel', en: 'Classic Pixel', ku: 'کلاسیک پیکسڵ', icon: '🖌️' },
    { id: 'pointy_ink', en: 'Pointy Ink', ku: 'مەرەکەبی تیژ', icon: '✒️' },
    { id: 'spray', en: 'Spray Can', ku: 'سپرای', icon: '💨' },
    { id: 'marker', en: 'Marker', ku: 'مارکەر', icon: '🖍️' },
    { id: 'oil', en: 'Oil Paint', ku: 'بۆیاخی ڕۆنی', icon: '🎨' },
    { id: 'watercolor', en: 'Watercolor', ku: 'بۆیاخی ئاوی', icon: '💧' },
    { id: 'acrylic', en: 'Acrylic', ku: 'ئاکریلیک', icon: '🖌️' },
    { id: 'chalk', en: 'Chalk', ku: 'تەباشیر', icon: '✏️' },
    { id: 'sparkle', en: 'Scatter Dabs', ku: 'پڕژەی هونەری', icon: '✨' },
    { id: 'random', en: 'Random', ku: 'هەڕەمەکی', icon: '🎲' },
  ];

  const BRUSH_SHAPES = [
    { id: 'round', symbol: '●', en: 'Round', ku: 'خڕ' },
    { id: 'square', symbol: '■', en: 'Square', ku: 'چوارگۆشە' },
    { id: 'pointy', symbol: '◆', en: 'Pointy', ku: 'تیژ' },
    { id: 'flat', symbol: '╱', en: 'Flat', ku: 'تەخت' },
    { id: 'star', symbol: '★', en: 'Star', ku: 'ئەستێرە' },
  ];

  const PAINTINGS = [
  {
    "id": 0,
    "title": "The Starry Night",
    "titleKu": "شەوی ئەستێرەدار",
    "artist": "Van Gogh",
    "artistKu": "ڤان گۆگ",
    "year": 1889,
    "src": "./paintings/00.png?v=5",
    "palette": [
      "#22272b",
      "#2c4296",
      "#4b6ead",
      "#7293b6",
      "#a4b9ab",
      "#c8c25e"
    ],
    "difficulty": 2
  },
  {
    "id": 1,
    "title": "Mona Lisa",
    "titleKu": "مۆنا لیزا",
    "artist": "Da Vinci",
    "artistKu": "داڤینچی",
    "year": 1503,
    "src": "./paintings/01.png?v=5",
    "palette": [
      "#2e1b2d",
      "#5a362a",
      "#666b4b",
      "#99682f",
      "#b2b471",
      "#e7c45d"
    ],
    "difficulty": 3
  },
  {
    "id": 2,
    "title": "The Scream",
    "titleKu": "هاوار",
    "artist": "Edvard Munch",
    "artistKu": "ئێدڤارد مونک",
    "year": 1893,
    "src": "./paintings/02.png?v=5",
    "palette": [
      "#484046",
      "#83654e",
      "#dd4818",
      "#d46d31",
      "#b98953",
      "#db9530"
    ],
    "difficulty": 2
  },
  {
    "id": 3,
    "title": "Girl with a Pearl Earring",
    "titleKu": "کچەکەی گوارە مرواری",
    "artist": "Vermeer",
    "artistKu": "ڤیرمێر",
    "year": 1665,
    "src": "./paintings/03.png?v=5",
    "palette": [
      "#251d11",
      "#3b4f60",
      "#67563a",
      "#bd9c6f",
      "#9cb0bd",
      "#ecd3b4"
    ],
    "difficulty": 2
  },
  {
    "id": 4,
    "title": "The Great Wave",
    "titleKu": "شەپۆلی گەورەی کاناگاوا",
    "artist": "Hokusai",
    "artistKu": "هۆکوسای",
    "year": 1831,
    "src": "./paintings/04.png?v=5",
    "palette": [
      "#112c51",
      "#2f5375",
      "#7e8280",
      "#b8bdb4",
      "#f6e0b6",
      "#f2edd6"
    ],
    "difficulty": 3
  },
  {
    "id": 5,
    "title": "Sunflowers",
    "titleKu": "گوڵەبەڕۆژەکان",
    "artist": "Van Gogh",
    "artistKu": "ڤان گۆگ",
    "year": 1888,
    "src": "./paintings/05.png?v=5",
    "palette": [
      "#474a1a",
      "#815508",
      "#70861c",
      "#b08d0d",
      "#d7c946",
      "#f5eb58"
    ],
    "difficulty": 2
  },
  {
    "id": 6,
    "title": "The Kiss",
    "titleKu": "ماچەکە",
    "artist": "Gustav Klimt",
    "artistKu": "کلیمت",
    "year": 1908,
    "src": "./paintings/06.png?v=5",
    "palette": [
      "#302618",
      "#8e72a8",
      "#9d7d2c",
      "#93ad4e",
      "#bfb283",
      "#dec240"
    ],
    "difficulty": 3
  },
  {
    "id": 7,
    "title": "Composition II",
    "titleKu": "پێکهاتەی ڕەنگە سەرەکییەکان",
    "artist": "Mondrian",
    "artistKu": "مۆندریان",
    "year": 1930,
    "src": "./paintings/07.png?v=5",
    "palette": [
      "#271f1e",
      "#085ea3",
      "#e8271e",
      "#ead463",
      "#e5e1de"
    ],
    "difficulty": 1
  },
  {
    "id": 8,
    "title": "Impression, Sunrise",
    "titleKu": "تێڕوانین، خۆرهەڵاتن",
    "artist": "Claude Monet",
    "artistKu": "مۆنێ",
    "year": 1872,
    "src": "./paintings/08.png?v=5",
    "palette": [
      "#3f6a4c",
      "#817d4f",
      "#c67035",
      "#6f9187",
      "#88a36d",
      "#c29361"
    ],
    "difficulty": 2
  },
  {
    "id": 9,
    "title": "Water Lilies & Bridge",
    "titleKu": "گوڵەنیلوفەر و پردەکە",
    "artist": "Claude Monet",
    "artistKu": "مۆنێ",
    "year": 1899,
    "src": "./paintings/09.png?v=5",
    "palette": [
      "#2f302a",
      "#4a6546",
      "#6b8c50",
      "#748893",
      "#7f9a81",
      "#aabd7d"
    ],
    "difficulty": 2
  },
  {
    "id": 10,
    "title": "The Birth of Venus",
    "titleKu": "لەدایکبوونی ڤینوس",
    "artist": "Botticelli",
    "artistKu": "بۆتیچێلی",
    "year": 1485,
    "src": "./paintings/10.png?v=5",
    "palette": [
      "#322b17",
      "#885328",
      "#7d7e59",
      "#c1893b",
      "#dab672",
      "#dad4ac"
    ],
    "difficulty": 3
  },
  {
    "id": 11,
    "title": "American Gothic",
    "titleKu": "گۆتیکی ئەمریکی",
    "artist": "Grant Wood",
    "artistKu": "گرانت وود",
    "year": 1930,
    "src": "./paintings/11.png?v=5",
    "palette": [
      "#171918",
      "#392711",
      "#6c5e43",
      "#998458",
      "#d7b479",
      "#dbdfb1"
    ],
    "difficulty": 2
  },
  {
    "id": 12,
    "title": "Wanderer above Fog",
    "titleKu": "گەشتیار لەسەر دەریای تەم",
    "artist": "Friedrich",
    "artistKu": "فریدریش",
    "year": 1818,
    "src": "./paintings/12.png?v=5",
    "palette": [
      "#131116",
      "#26272d",
      "#55565a",
      "#828f9d",
      "#b4bac6",
      "#d6dae8"
    ],
    "difficulty": 2
  },
  {
    "id": 13,
    "title": "La Grande Jatte",
    "titleKu": "یەکشەممەیەک لە لا گراند جات",
    "artist": "Seurat",
    "artistKu": "سێورا",
    "year": 1886,
    "src": "./paintings/13.png?v=5",
    "palette": [
      "#283932",
      "#5e526b",
      "#577251",
      "#a76755",
      "#c4bb53",
      "#c3bcb1"
    ],
    "difficulty": 3
  },
  {
    "id": 14,
    "title": "Café Terrace at Night",
    "titleKu": "تەڕاسی قاوەخانە لە شەودا",
    "artist": "Van Gogh",
    "artistKu": "ڤان گۆگ",
    "year": 1888,
    "src": "./paintings/14.png?v=5",
    "palette": [
      "#1d253c",
      "#0d53b6",
      "#5c6846",
      "#447296",
      "#a5822f",
      "#c8ae20"
    ],
    "difficulty": 2
  },
  {
    "id": 15,
    "title": "Creation of Adam",
    "titleKu": "دروستکردنی ئادەم",
    "artist": "Michelangelo",
    "artistKu": "میکێلانجێلۆ",
    "year": 1512,
    "src": "./paintings/15.png?v=5",
    "palette": [
      "#442010",
      "#534726",
      "#7c5728",
      "#b28a53",
      "#a59381",
      "#e4d8bc"
    ],
    "difficulty": 3
  },
  {
    "id": 16,
    "title": "Bedroom in Arles",
    "titleKu": "ژووری خەو لە ئارلێس",
    "artist": "Van Gogh",
    "artistKu": "ڤان گۆگ",
    "year": 1888,
    "src": "./paintings/16.png?v=5",
    "palette": [
      "#394521",
      "#a64102",
      "#b07b24",
      "#cf9002",
      "#bbb828",
      "#b3c3a9"
    ],
    "difficulty": 2
  },
  {
    "id": 17,
    "title": "The Swing",
    "titleKu": "جۆلانە",
    "artist": "Fragonard",
    "artistKu": "فراگۆنارد",
    "year": 1767,
    "src": "./paintings/17.png?v=5",
    "palette": [
      "#313036",
      "#50554c",
      "#6f7760",
      "#b47754",
      "#91a580",
      "#d0cb9d"
    ],
    "difficulty": 3
  },
  {
    "id": 18,
    "title": "Liberty Leading the People",
    "titleKu": "ئازادی پێشەوایەتی گەل دەکات",
    "artist": "Delacroix",
    "artistKu": "دێلاکروا",
    "year": 1830,
    "src": "./paintings/18.png?v=5",
    "palette": [
      "#26271d",
      "#554929",
      "#ad503b",
      "#8d7b50",
      "#8f9082",
      "#cdc3a2"
    ],
    "difficulty": 3
  },
  {
    "id": 19,
    "title": "The Fighting Temeraire",
    "titleKu": "کەشتیی تێمێرێر",
    "artist": "Turner",
    "artistKu": "تێرنەر",
    "year": 1839,
    "src": "./paintings/19.png?v=5",
    "palette": [
      "#4f2a17",
      "#8a672d",
      "#aa6719",
      "#898783",
      "#c8a456",
      "#bda780"
    ],
    "difficulty": 2
  },
  {
    "id": 20,
    "title": "Van Gogh Self-Portrait",
    "titleKu": "وێنەی خۆی - ڤان گۆگ",
    "artist": "Van Gogh",
    "artistKu": "ڤان گۆگ",
    "year": 1889,
    "src": "./paintings/20.png?v=5",
    "palette": [
      "#192a2f",
      "#44281f",
      "#214a41",
      "#a34d23",
      "#776440",
      "#d7b176"
    ],
    "difficulty": 2
  },
  {
    "id": 21,
    "title": "The Milkmaid",
    "titleKu": "شیرفرۆشەکە",
    "artist": "Vermeer",
    "artistKu": "ڤیرمێر",
    "year": 1658,
    "src": "./paintings/21.png?v=5",
    "palette": [
      "#1d1e20",
      "#142c4e",
      "#594027",
      "#9e896e",
      "#cfab6d",
      "#e4ddc8"
    ],
    "difficulty": 2
  },
  {
    "id": 22,
    "title": "The Night Watch",
    "titleKu": "پاسەوانی شەو",
    "artist": "Rembrandt",
    "artistKu": "ڕێمبرانت",
    "year": 1642,
    "src": "./paintings/22.png?v=5",
    "palette": [
      "#291e12",
      "#443117",
      "#5e4825",
      "#805526",
      "#9c8052",
      "#d2be8b"
    ],
    "difficulty": 3
  },
  {
    "id": 23,
    "title": "The Last Supper",
    "titleKu": "دوایین شێو",
    "artist": "Da Vinci",
    "artistKu": "داڤینچی",
    "year": 1498,
    "src": "./paintings/23.png?v=5",
    "palette": [
      "#423220",
      "#705e43",
      "#94673b",
      "#878a86",
      "#b59e7a",
      "#d9d3c0"
    ],
    "difficulty": 3
  },
  {
    "id": 24,
    "title": "The School of Athens",
    "titleKu": "قوتابخانەی ئەسینا",
    "artist": "Raphael",
    "artistKu": "ڕافائێل",
    "year": 1511,
    "src": "./paintings/24.png?v=5",
    "palette": [
      "#382415",
      "#75471c",
      "#847151",
      "#c68e52",
      "#b0a07f",
      "#e1d6b1"
    ],
    "difficulty": 3
  },
  {
    "id": 25,
    "title": "The Sleeping Gypsy",
    "titleKu": "قەرەجە خەوتووەکە",
    "artist": "Rousseau",
    "artistKu": "ڕووسۆ",
    "year": 1897,
    "src": "./paintings/25.png?v=5",
    "palette": [
      "#2d261c",
      "#76674a",
      "#2d7499",
      "#bb885f",
      "#52a7c9",
      "#baba9d"
    ],
    "difficulty": 2
  },
  {
    "id": 26,
    "title": "Whistler's Mother",
    "titleKu": "دایکی ویسلەر",
    "artist": "Whistler",
    "artistKu": "ویسلەر",
    "year": 1871,
    "src": "./paintings/26.png?v=5",
    "palette": [
      "#1d1b10",
      "#464536",
      "#6c643e",
      "#959480",
      "#c3b596",
      "#e7e3dc"
    ],
    "difficulty": 1
  },
  {
    "id": 27,
    "title": "The Card Players",
    "titleKu": "یاریزانانی کارت",
    "artist": "Cézanne",
    "artistKu": "سێزان",
    "year": 1895,
    "src": "./paintings/27.png?v=5",
    "palette": [
      "#312422",
      "#5a3720",
      "#8b4009",
      "#977448",
      "#c86911",
      "#cead5d"
    ],
    "difficulty": 2
  },
  {
    "id": 28,
    "title": "The Gleaners",
    "titleKu": "خۆشەچنەکان",
    "artist": "Millet",
    "artistKu": "مییێ",
    "year": 1857,
    "src": "./paintings/28.png?v=5",
    "palette": [
      "#1a141d",
      "#382c27",
      "#5d4d37",
      "#8b774c",
      "#b2a172",
      "#e0d1bb"
    ],
    "difficulty": 2
  },
  {
    "id": 29,
    "title": "Red Fuji",
    "titleKu": "فوجی سوور",
    "artist": "Hokusai",
    "artistKu": "هۆکوسای",
    "year": 1831,
    "src": "./paintings/29.png?v=5",
    "palette": [
      "#061665",
      "#4d5346",
      "#2d5690",
      "#a92f19",
      "#dfe3d2"
    ],
    "difficulty": 1
  },
  {
    "id": 30,
    "title": "Composition R/Y/B",
    "titleKu": "پێکهاتەی سوور و زەرد و شین",
    "artist": "Mondrian",
    "artistKu": "مۆندریان",
    "year": 1921,
    "src": "./paintings/30.png?v=5",
    "palette": [
      "#252517",
      "#214175",
      "#c7412c",
      "#e2ba47",
      "#ccced2"
    ],
    "difficulty": 1
  },
  {
    "id": 31,
    "title": "Suprematist Composition",
    "titleKu": "پێکهاتەی سوپریماتیست",
    "artist": "Malevich",
    "artistKu": "مالێڤیچ",
    "year": 1915,
    "src": "./paintings/31.png?v=5",
    "palette": [
      "#221820",
      "#01115f",
      "#3d7f38",
      "#d48217",
      "#edeae8"
    ],
    "difficulty": 1
  },
  {
    "id": 32,
    "title": "On White II",
    "titleKu": "لەسەر سپی II",
    "artist": "Kandinsky",
    "artistKu": "کاندینسکی",
    "year": 1923,
    "src": "./paintings/32.png?v=5",
    "palette": [
      "#2e292a",
      "#555d99",
      "#856535",
      "#d65321",
      "#eebb23",
      "#e5e4db"
    ],
    "difficulty": 1
  },
  {
    "id": 33,
    "title": "The Yellow House",
    "titleKu": "خانووە زەردەکە",
    "artist": "Van Gogh",
    "artistKu": "ڤان گۆگ",
    "year": 1888,
    "src": "./paintings/33.png?v=5",
    "palette": [
      "#1c448c",
      "#3f4b2f",
      "#a97c1a",
      "#928942",
      "#c1ba6b",
      "#cdb94b"
    ],
    "difficulty": 1
  },
  {
    "id": 34,
    "title": "Almond Blossom",
    "titleKu": "گوڵی بادەم",
    "artist": "Van Gogh",
    "artistKu": "ڤان گۆگ",
    "year": 1890,
    "src": "./paintings/34.png?v=5",
    "palette": [
      "#375439",
      "#739261",
      "#4a94a4",
      "#68aeb1",
      "#bccb9e"
    ],
    "difficulty": 1
  },
  {
    "id": 35,
    "title": "Wheatfield with Crows",
    "titleKu": "کێڵگەی گەنم و قەلەڕەش",
    "artist": "Van Gogh",
    "artistKu": "ڤان گۆگ",
    "year": 1890,
    "src": "./paintings/35.png?v=5",
    "palette": [
      "#1e3166",
      "#2d5bc5",
      "#b9863a",
      "#95c0eb",
      "#d8c428"
    ],
    "difficulty": 1
  },
  {
    "id": 36,
    "title": "Irises",
    "titleKu": "گوڵی سەوسەن",
    "artist": "Van Gogh",
    "artistKu": "ڤان گۆگ",
    "year": 1889,
    "src": "./paintings/36.png?v=5",
    "palette": [
      "#3353a3",
      "#4a6c72",
      "#b47742",
      "#87a942",
      "#71b28d"
    ],
    "difficulty": 1
  },
  {
    "id": 37,
    "title": "Poppy Field",
    "titleKu": "کێڵگەی شەقایق",
    "artist": "Claude Monet",
    "artistKu": "مۆنێ",
    "year": 1873,
    "src": "./paintings/37.png?v=5",
    "palette": [
      "#44462c",
      "#b2632d",
      "#948652",
      "#abd2d9",
      "#e3e3d1"
    ],
    "difficulty": 1
  },
  {
    "id": 38,
    "title": "San Giorgio at Dusk",
    "titleKu": "سان جۆرجیۆ لە ئێوارەدا",
    "artist": "Claude Monet",
    "artistKu": "مۆنێ",
    "year": 1908,
    "src": "./paintings/38.png?v=5",
    "palette": [
      "#633828",
      "#4378a9",
      "#c5711f",
      "#70a66d",
      "#c6b837"
    ],
    "difficulty": 1
  },
  {
    "id": 39,
    "title": "Woman with a Parasol",
    "titleKu": "خانمە چەتربەدەستەکە",
    "artist": "Claude Monet",
    "artistKu": "مۆنێ",
    "year": 1875,
    "src": "./paintings/39.png?v=5",
    "palette": [
      "#39442c",
      "#6b6f2f",
      "#6d7c8b",
      "#81a6c6",
      "#bbbbb2"
    ],
    "difficulty": 1
  },
  {
    "id": 40,
    "title": "The Dance",
    "titleKu": "سەماکە",
    "artist": "Henri Matisse",
    "artistKu": "ماتیس",
    "year": 1910,
    "src": "./paintings/40.png?v=5",
    "palette": [
      "#1c6ed1",
      "#f54418",
      "#11a2a6",
      "#f77743"
    ],
    "difficulty": 1
  },
  {
    "id": 41,
    "title": "Goldfish",
    "titleKu": "ماسییە ئاڵتوونییەکان",
    "artist": "Henri Matisse",
    "artistKu": "ماتیس",
    "year": 1912,
    "src": "./paintings/41.png?v=5",
    "palette": [
      "#363327",
      "#f53a04",
      "#34a834",
      "#5eac70",
      "#c79284",
      "#cdc651"
    ],
    "difficulty": 1
  },
  {
    "id": 42,
    "title": "The Blue Rider",
    "titleKu": "سوارە شینەکە",
    "artist": "Kandinsky",
    "artistKu": "کاندینسکی",
    "year": 1903,
    "src": "./paintings/42.png?v=5",
    "palette": [
      "#2b2828",
      "#684119",
      "#515e14",
      "#7b801e",
      "#799787"
    ],
    "difficulty": 1
  },
  {
    "id": 43,
    "title": "Blue Horse I",
    "titleKu": "ئەسپە شینەکە",
    "artist": "Franz Marc",
    "artistKu": "فرانز مارک",
    "year": 1911,
    "src": "./paintings/43.png?v=5",
    "palette": [
      "#2b3666",
      "#2d6939",
      "#b55055",
      "#4983b3",
      "#c2c3bf",
      "#d8c735"
    ],
    "difficulty": 1
  },
  {
    "id": 44,
    "title": "Yellow Cow",
    "titleKu": "مانگا زەردەکە",
    "artist": "Franz Marc",
    "artistKu": "فرانز مارک",
    "year": 1911,
    "src": "./paintings/44.png?v=5",
    "palette": [
      "#281f1a",
      "#56570d",
      "#9d5121",
      "#c64506",
      "#d9ac0d",
      "#d7c78e"
    ],
    "difficulty": 1
  },
  {
    "id": 45,
    "title": "Senecio",
    "titleKu": "سێنێسیۆ",
    "artist": "Paul Klee",
    "artistKu": "پاوڵ کلی",
    "year": 1922,
    "src": "./paintings/45.png?v=5",
    "palette": [
      "#bf611e",
      "#be7939",
      "#c48380",
      "#d8a83c",
      "#e0c5a8"
    ],
    "difficulty": 1
  },
  {
    "id": 46,
    "title": "Red Balloon",
    "titleKu": "باڵۆنی سوور",
    "artist": "Paul Klee",
    "artistKu": "پاوڵ کلی",
    "year": 1922,
    "src": "./paintings/46.png?v=5",
    "palette": [
      "#3e2d27",
      "#a93417",
      "#546340",
      "#92703a",
      "#b6b178",
      "#cab053"
    ],
    "difficulty": 1
  },
  {
    "id": 47,
    "title": "Tiger in a Storm",
    "titleKu": "پڵنگ لەناو گەردەلوولدا",
    "artist": "Rousseau",
    "artistKu": "ڕووسۆ",
    "year": 1891,
    "src": "./paintings/47.png?v=5",
    "palette": [
      "#3d3719",
      "#a74f0d",
      "#846d27",
      "#be9728",
      "#b2996e"
    ],
    "difficulty": 1
  },
  {
    "id": 48,
    "title": "Basket of Apples",
    "titleKu": "سەبەتەی سێوەکان",
    "artist": "Cézanne",
    "artistKu": "سێزان",
    "year": 1893,
    "src": "./paintings/48.png?v=5",
    "palette": [
      "#3d4238",
      "#735b27",
      "#af5b14",
      "#c19e40",
      "#bac9b2"
    ],
    "difficulty": 1
  },
  {
    "id": 49,
    "title": "The Sower",
    "titleKu": "تۆوچێنەرەکە",
    "artist": "Van Gogh",
    "artistKu": "ڤان گۆگ",
    "year": 1888,
    "src": "./paintings/49.png?v=5",
    "palette": [
      "#252921",
      "#5a6030",
      "#646c7f",
      "#aba14d",
      "#c1c537"
    ],
    "difficulty": 1
  },
  {
    "id": 50,
    "title": "Starry Night Rhône",
    "titleKu": "ئەستێرەکانی سەر ڕۆن",
    "artist": "Van Gogh",
    "artistKu": "ڤان گۆگ",
    "year": 1888,
    "src": "./paintings/50.png?v=5",
    "palette": [
      "#212e2e",
      "#324c5c",
      "#4e5f3c",
      "#4e7494",
      "#959c4d"
    ],
    "difficulty": 1
  },
  {
    "id": 51,
    "title": "Plum Park in Kameido",
    "titleKu": "باخی هەڵوژەی کامێیدۆ",
    "artist": "Hiroshige",
    "artistKu": "هیرۆشیگێ",
    "year": 1857,
    "src": "./paintings/51.png?v=5",
    "palette": [
      "#292e31",
      "#4c5e5f",
      "#bd5e49",
      "#baa38b",
      "#e1d4bc"
    ],
    "difficulty": 1
  },
  {
    "id": 52,
    "title": "Cliff Walk Pourville",
    "titleKu": "پیاسەی کەناری پوورڤیل",
    "artist": "Claude Monet",
    "artistKu": "مۆنێ",
    "year": 1882,
    "src": "./paintings/52.png?v=5",
    "palette": [
      "#605c49",
      "#739146",
      "#ac9c6c",
      "#95b4b0",
      "#75b9e4"
    ],
    "difficulty": 1
  },
  {
    "id": 53,
    "title": "The Fifer",
    "titleKu": "فلووتژەنەکە",
    "artist": "Édouard Manet",
    "artistKu": "مانێت",
    "year": 1866,
    "src": "./paintings/53.png?v=5",
    "palette": [
      "#100b0e",
      "#6d150a",
      "#847f6b",
      "#c1a54b",
      "#e8d5b8"
    ],
    "difficulty": 1
  },
  {
    "id": 54,
    "title": "The Tree of Life",
    "titleKu": "درەختی ژیان",
    "artist": "Gustav Klimt",
    "artistKu": "کلیمت",
    "year": 1909,
    "src": "./paintings/54.png?v=5",
    "palette": [
      "#302b28",
      "#a3884f",
      "#ceb26d",
      "#eac68f",
      "#e0d6c1"
    ],
    "difficulty": 1
  },
  {
    "id": 55,
    "title": "Flaming June",
    "titleKu": "جونی گڕگرتوو",
    "artist": "Leighton",
    "artistKu": "لەیتۆن",
    "year": 1895,
    "src": "./paintings/55.png?v=5",
    "palette": [
      "#4e1909",
      "#974d0e",
      "#d85402",
      "#f2861b",
      "#e0b88d"
    ],
    "difficulty": 1
  },
  {
    "id": 56,
    "title": "The Star",
    "titleKu": "ئەستێرەکە",
    "artist": "Edgar Degas",
    "artistKu": "دێگاس",
    "year": 1878,
    "src": "./paintings/56.png?v=5",
    "palette": [
      "#2e2717",
      "#4d4326",
      "#736742",
      "#a3805c",
      "#d0b892"
    ],
    "difficulty": 1
  },
  {
    "id": 57,
    "title": "The Blue Boy",
    "titleKu": "کوڕە شینەکە",
    "artist": "Gainsborough",
    "artistKu": "گەینزبۆرۆ",
    "year": 1770,
    "src": "./paintings/57.png?v=5",
    "palette": [
      "#0e2335",
      "#474938",
      "#2e5b77",
      "#937b4d",
      "#92aebb"
    ],
    "difficulty": 1
  },
  {
    "id": 58,
    "title": "Moonrise over Sea",
    "titleKu": "مانگهەڵاتن لەسەر دەریا",
    "artist": "Friedrich",
    "artistKu": "فریدریش",
    "year": 1822,
    "src": "./paintings/58.png?v=5",
    "palette": [
      "#2a1e15",
      "#4b494e",
      "#726a82",
      "#a69ba2",
      "#ddc29f"
    ],
    "difficulty": 1
  },
  {
    "id": 59,
    "title": "Old Battersea Bridge",
    "titleKu": "پردی کۆنی باتێرسی",
    "artist": "Whistler",
    "artistKu": "ویسلەر",
    "year": 1872,
    "src": "./paintings/59.png?v=5",
    "palette": [
      "#2e4946",
      "#3c6d77",
      "#8eb2a6",
      "#aed2c9"
    ],
    "difficulty": 1
  }
];

  const WORDS = [
  // Animals (26)
  { id: 'duck', en: 'Duck', ku: 'مراوی', emoji: '🦆', category: 'animals' },
  { id: 'cat', en: 'Cat', ku: 'پشیلە', emoji: '🐱', category: 'animals' },
  { id: 'dog', en: 'Dog', ku: 'سەگ', emoji: '🐶', category: 'animals' },
  { id: 'lion', en: 'Lion', ku: 'شێر', emoji: '🦁', category: 'animals' },
  { id: 'elephant', en: 'Elephant', ku: 'فیل', emoji: '🐘', category: 'animals' },
  { id: 'penguin', en: 'Penguin', ku: 'پەنگوین', emoji: '🐧', category: 'animals' },
  { id: 'octopus', en: 'Octopus', ku: 'هەشتپێ', emoji: '🐙', category: 'animals' },
  { id: 'owl', en: 'Owl', ku: 'کوندەپەپوو', emoji: '🦉', category: 'animals' },
  { id: 'butterfly', en: 'Butterfly', ku: 'پەپوولە', emoji: '🦋', category: 'animals' },
  { id: 'turtle', en: 'Turtle', ku: 'کیسەڵ', emoji: '🐢', category: 'animals' },
  { id: 'frog', en: 'Frog', ku: 'بۆق', emoji: '🐸', category: 'animals' },
  { id: 'shark', en: 'Shark', ku: 'قرش', emoji: '🦈', category: 'animals' },
  { id: 'flamingo', en: 'Flamingo', ku: 'فلامینگۆ', emoji: '🦩', category: 'animals' },
  { id: 'bee', en: 'Bee', ku: 'هەنگ', emoji: '🐝', category: 'animals' },
  { id: 'fox', en: 'Fox', ku: 'ڕێوی', emoji: '🦊', category: 'animals' },
  { id: 'rabbit', en: 'Rabbit', ku: 'کەروێشک', emoji: '🐰', category: 'animals' },
  { id: 'whale', en: 'Whale', ku: 'نەهەنگ', emoji: '🐋', category: 'animals' },
  { id: 'horse', en: 'Horse', ku: 'ئەسپ', emoji: '🐴', category: 'animals' },
  { id: 'giraffe', en: 'Giraffe', ku: 'زەرافە', emoji: '🦒', category: 'animals' },
  { id: 'dolphin', en: 'Dolphin', ku: 'دۆلفین', emoji: '🐬', category: 'animals' },
  { id: 'panda', en: 'Panda', ku: 'پاندا', emoji: '🐼', category: 'animals' },
  { id: 'koala', en: 'Koala', ku: 'کۆوالا', emoji: '🐨', category: 'animals' },
  { id: 'hedgehog', en: 'Hedgehog', ku: 'ژیشک', emoji: '🦔', category: 'animals' },
  { id: 'crab', en: 'Crab', ku: 'قرژاڵ', emoji: '🦀', category: 'animals' },
  { id: 'camel', en: 'Camel', ku: 'وشتر', emoji: '🐪', category: 'animals' },
  { id: 'kangaroo', en: 'Kangaroo', ku: 'کەنگەر', emoji: '🦘', category: 'animals' },
  // Food (24)
  { id: 'pizza', en: 'Pizza', ku: 'پیتزا', emoji: '🍕', category: 'food' },
  { id: 'pomegranate', en: 'Pomegranate', ku: 'هەنار', emoji: '🔴', category: 'food' },
  { id: 'teapot', en: 'Teapot', ku: 'چایدان', emoji: '🫖', category: 'food' },
  { id: 'kebab', en: 'Kebab', ku: 'کەباب', emoji: '🍢', category: 'food' },
  { id: 'burger', en: 'Burger', ku: 'بەرگەر', emoji: '🍔', category: 'food' },
  { id: 'watermelon', en: 'Watermelon', ku: 'شووتی', emoji: '🍉', category: 'food' },
  { id: 'icecream', en: 'Ice Cream', ku: 'ئایسکرێم', emoji: '🍦', category: 'food' },
  { id: 'donut', en: 'Donut', ku: 'دۆنەت', emoji: '🍩', category: 'food' },
  { id: 'strawberry', en: 'Strawberry', ku: 'شلک', emoji: '🍓', category: 'food' },
  { id: 'banana', en: 'Banana', ku: 'مۆز', emoji: '🍌', category: 'food' },
  { id: 'cupcake', en: 'Cupcake', ku: 'کەپکەیک', emoji: '🧁', category: 'food' },
  { id: 'croissant', en: 'Croissant', ku: 'کرواسانت', emoji: '🥐', category: 'food' },
  { id: 'cheese', en: 'Cheese', ku: 'پەنیر', emoji: '🧀', category: 'food' },
  { id: 'grapes', en: 'Grapes', ku: 'ترێ', emoji: '🍇', category: 'food' },
  { id: 'popcorn', en: 'Popcorn', ku: 'گەنمەشامی', emoji: '🍿', category: 'food' },
  { id: 'honey', en: 'Honey Jar', ku: 'هەنگوین', emoji: '🍯', category: 'food' },
  { id: 'taco', en: 'Taco', ku: 'تاکۆ', emoji: '🌮', category: 'food' },
  { id: 'sushi', en: 'Sushi', ku: 'سوشی', emoji: '🍣', category: 'food' },
  { id: 'avocado', en: 'Avocado', ku: 'ئەڤۆکادۆ', emoji: '🥑', category: 'food' },
  { id: 'cherries', en: 'Cherries', ku: 'گێلاس', emoji: '🍒', category: 'food' },
  { id: 'friedegg', en: 'Fried Egg', ku: 'هێلکەی سوورکراوە', emoji: '🍳', category: 'food' },
  { id: 'pineapple', en: 'Pineapple', ku: 'ئەنەناس', emoji: '🍍', category: 'food' },
  { id: 'pretzel', en: 'Pretzel', ku: 'پرێتزڵ', emoji: '🥨', category: 'food' },
  { id: 'pancakes', en: 'Pancakes', ku: 'پانکەیک', emoji: '🥞', category: 'food' },
  // Objects (24)
  { id: 'rocket', en: 'Rocket', ku: 'مووشەک', emoji: '🚀', category: 'objects' },
  { id: 'castle', en: 'Castle', ku: 'قەڵا', emoji: '🏰', category: 'objects' },
  { id: 'guitar', en: 'Guitar', ku: 'گیتار', emoji: '🎸', category: 'objects' },
  { id: 'crown', en: 'Crown', ku: 'تاج', emoji: '👑', category: 'objects' },
  { id: 'bicycle', en: 'Bicycle', ku: 'پاسکیل', emoji: '🚲', category: 'objects' },
  { id: 'umbrella', en: 'Umbrella', ku: 'چەتر', emoji: '☂️', category: 'objects' },
  { id: 'camera', en: 'Camera', ku: 'کامێرا', emoji: '📷', category: 'objects' },
  { id: 'watch', en: 'Watch', ku: 'کاتژمێر', emoji: '⌚', category: 'objects' },
  { id: 'sailboat', en: 'Sailboat', ku: 'بەلەم', emoji: '⛵', category: 'objects' },
  { id: 'lighthouse', en: 'Lighthouse', ku: 'منارەی دەریایی', emoji: '🗼', category: 'objects' },
  { id: 'balloon', en: 'Balloon', ku: 'میزەڵدان', emoji: '🎈', category: 'objects' },
  { id: 'telescope', en: 'Telescope', ku: 'تەلەسکۆپ', emoji: '🔭', category: 'objects' },
  { id: 'key', en: 'Key', ku: 'کلیل', emoji: '🔑', category: 'objects' },
  { id: 'lamp', en: 'Lamp', ku: 'چرا', emoji: '💡', category: 'objects' },
  { id: 'robot', en: 'Robot', ku: 'ڕۆبۆت', emoji: '🤖', category: 'objects' },
  { id: 'glasses', en: 'Sunglasses', ku: 'چاویلکە', emoji: '🕶️', category: 'objects' },
  { id: 'skateboard', en: 'Skateboard', ku: 'سکەیتبۆرد', emoji: '🛹', category: 'objects' },
  { id: 'chest', en: 'Treasure Chest', ku: 'سندوقی گەنجینە', emoji: '🧰', category: 'objects' },
  { id: 'anchor', en: 'Anchor', ku: 'لەنگەر', emoji: '⚓', category: 'objects' },
  { id: 'hotair', en: 'Hot Air Balloon', ku: 'باڵۆنی گەرم', emoji: '🎈', category: 'objects' },
  { id: 'headphones', en: 'Headphones', ku: 'گوێچکەگر', emoji: '🎧', category: 'objects' },
  { id: 'drum', en: 'Drum', ku: 'دەهۆڵ', emoji: '🥁', category: 'objects' },
  { id: 'hourglass', en: 'Hourglass', ku: 'کاتژمێری خۆڵی', emoji: '⏳', category: 'objects' },
  { id: 'compass', en: 'Compass', ku: 'قیبلەنوما', emoji: '🧭', category: 'objects' },
  // Nature (22)
  { id: 'mountain', en: 'Mountain', ku: 'چیا', emoji: '⛰️', category: 'nature' },
  { id: 'volcano', en: 'Volcano', ku: 'گڕکان', emoji: '🌋', category: 'nature' },
  { id: 'rainbow', en: 'Rainbow', ku: 'پەلکەزێڕینە', emoji: '🌈', category: 'nature' },
  { id: 'cactus', en: 'Cactus', ku: 'کاکتوس', emoji: '🌵', category: 'nature' },
  { id: 'palmtree', en: 'Palm Tree', ku: 'دارخورما', emoji: '🌴', category: 'nature' },
  { id: 'sunflower', en: 'Sunflower', ku: 'گوڵەبەڕۆژە', emoji: '🌻', category: 'nature' },
  { id: 'tornado', en: 'Tornado', ku: 'گەردەلوول', emoji: '🌪️', category: 'nature' },
  { id: 'snowflake', en: 'Snowflake', ku: 'دەنکەبەفر', emoji: '❄️', category: 'nature' },
  { id: 'campfire', en: 'Campfire', ku: 'ئاگری کەمپ', emoji: '🔥', category: 'nature' },
  { id: 'moon', en: 'Crescent Moon', ku: 'مانگی هیلال', emoji: '🌙', category: 'nature' },
  { id: 'island', en: 'Island', ku: 'دوورگە', emoji: '🏝️', category: 'nature' },
  { id: 'mushroom', en: 'Mushroom', ku: 'قارچک', emoji: '🍄', category: 'nature' },
  { id: 'raincloud', en: 'Rain Cloud', ku: 'هەور و باران', emoji: '🌧️', category: 'nature' },
  { id: 'sunset', en: 'Sunset', ku: 'خۆرئاوابوون', emoji: '🌅', category: 'nature' },
  { id: 'waterfall', en: 'Waterfall', ku: 'تاڤگە', emoji: '💧', category: 'nature' },
  { id: 'lightning', en: 'Lightning', ku: 'بروسکە', emoji: '⚡', category: 'nature' },
  { id: 'coral', en: 'Coral Reef', ku: 'مەرجانی دەریایی', emoji: '🪸', category: 'nature' },
  { id: 'pinetree', en: 'Pine Tree', ku: 'داری سنۆبەر', emoji: '🌲', category: 'nature' },
  { id: 'desert', en: 'Desert Dune', ku: 'تەپۆڵکەی بیابان', emoji: '🏜️', category: 'nature' },
  { id: 'starrysky', en: 'Starry Sky', ku: 'ئاسمانی پڕ ئەستێرە', emoji: '🌌', category: 'nature' },
  { id: 'rose', en: 'Red Rose', ku: 'گوڵی سوور', emoji: '🌹', category: 'nature' },
  { id: 'tulip', en: 'Tulip', ku: 'گوڵی لالە', emoji: '🌷', category: 'nature' },
  // Fantasy (20)
  { id: 'dragon', en: 'Dragon', ku: 'ئەژدیها', emoji: '🐉', category: 'fantasy' },
  { id: 'wizard', en: 'Wizard', ku: 'جادووگەر', emoji: '🧙', category: 'fantasy' },
  { id: 'pirate', en: 'Pirate', ku: 'دەریاچەگر', emoji: '🏴‍☠️', category: 'fantasy' },
  { id: 'astronaut', en: 'Astronaut', ku: 'فڕۆکەوانی بۆشایی', emoji: '👨‍🚀', category: 'fantasy' },
  { id: 'mermaid', en: 'Mermaid', ku: 'پەریی دەریا', emoji: '🧜', category: 'fantasy' },
  { id: 'ninja', en: 'Ninja', ku: 'نینجا', emoji: '🥷', category: 'fantasy' },
  { id: 'alien', en: 'Alien', ku: 'بوونەوەری بۆشایی', emoji: '👽', category: 'fantasy' },
  { id: 'ufo', en: 'UFO', ku: 'سەحنی فڕیو', emoji: '🛸', category: 'fantasy' },
  { id: 'unicorn', en: 'Unicorn', ku: 'یونیکۆرن', emoji: '🦄', category: 'fantasy' },
  { id: 'knight', en: 'Knight', ku: 'سوارچاک', emoji: '🛡️', category: 'fantasy' },
  { id: 'ghost', en: 'Ghost', ku: 'تارمایی', emoji: '👻', category: 'fantasy' },
  { id: 'vampire', en: 'Vampire', ku: 'خوێنمژ', emoji: '🧛', category: 'fantasy' },
  { id: 'superhero', en: 'Superhero', ku: 'سوپەرهیرۆ', emoji: '🦸', category: 'fantasy' },
  { id: 'genie', en: 'Genie Lamp', ku: 'چرای جنۆکە', emoji: '🧞', category: 'fantasy' },
  { id: 'phoenix', en: 'Phoenix', ku: 'سیمرغ', emoji: '🐦‍🔥', category: 'fantasy' },
  { id: 'map', en: 'Treasure Map', ku: 'نەخشەی گەنجینە', emoji: '🗺️', category: 'fantasy' },
  { id: 'potion', en: 'Magic Potion', ku: 'دەرمانی جادوویی', emoji: '🧪', category: 'fantasy' },
  { id: 'fairy', en: 'Fairy', ku: 'پەری', emoji: '🧚', category: 'fantasy' },
  { id: 'yeti', en: 'Yeti', ku: 'یێتی', emoji: '❄️', category: 'fantasy' },
  { id: 'werewolf', en: 'Werewolf', ku: 'گورگەپیاو', emoji: '🐺', category: 'fantasy' },
  // Culture (18)
  { id: 'citadel', en: 'Erbil Citadel', ku: 'قەڵای هەولێر', emoji: '🏰', category: 'culture' },
  { id: 'newroz', en: 'Newroz Fire', ku: 'ئاگری نەورۆز', emoji: '🔥', category: 'culture' },
  { id: 'dolma', en: 'Dolma', ku: 'دۆڵمە', emoji: '🍲', category: 'culture' },
  { id: 'baklava', en: 'Baklava', ku: 'پاقلاوە', emoji: '🍯', category: 'culture' },
  { id: 'samovar', en: 'Samovar', ku: 'سەماوەر', emoji: '🫖', category: 'culture' },
  { id: 'teaglass', en: 'Tea Glass', ku: 'پیاڵەی چا', emoji: '🍵', category: 'culture' },
  { id: 'daf', en: 'Daf Drum', ku: 'دەف', emoji: '🥁', category: 'culture' },
  { id: 'carpet', en: 'Kurdish Carpet', ku: 'فەرشی کوردی', emoji: '🧶', category: 'culture' },
  { id: 'stonebridge', en: 'Stone Bridge', ku: 'پردی بەردین', emoji: '🌉', category: 'culture' },
  { id: 'village', en: 'Mountain Village', ku: 'گوندی شاخاوی', emoji: '🏘️', category: 'culture' },
  { id: 'tandoor', en: 'Tandoor Bread', ku: 'نانی تەنوور', emoji: '🫓', category: 'culture' },
  { id: 'flag', en: 'Sun Flag', ku: 'ئاڵای کوردستان', emoji: '☀️', category: 'culture' },
  { id: 'figtree', en: 'Fig Tree', ku: 'داری هەنجیر', emoji: '🌳', category: 'culture' },
  { id: 'lantern', en: 'Lantern', ku: 'فانۆس', emoji: '🏮', category: 'culture' },
  { id: 'pyramid', en: 'Pyramid', ku: 'هەڕەم', emoji: '🔺', category: 'culture' },
  { id: 'eiffel', en: 'Eiffel Tower', ku: 'تاوەری ئیڤڵ', emoji: '🗼', category: 'culture' },
  { id: 'pagoda', en: 'Pagoda', ku: 'پەرستگای ژاپۆنی', emoji: '⛩️', category: 'culture' },
  { id: 'windmill', en: 'Windmill', ku: 'ئاشەبا', emoji: '🌬️', category: 'culture' },
  // Funny (20)
  { id: 'flyingpig', en: 'Flying Pig', ku: 'بەرازی باڵدار', emoji: '🐷', category: 'funny' },
  { id: 'dancingcactus', en: 'Dancing Cactus', ku: 'کاکتوسی سەماکار', emoji: '🌵', category: 'funny' },
  { id: 'angrycat', en: 'Angry Cat', ku: 'پشیلەی تووڕە', emoji: '😾', category: 'funny' },
  { id: 'sleepingdragon', en: 'Sleeping Dragon', ku: 'ئەژدیهای خەوتوو', emoji: '😴', category: 'funny' },
  { id: 'rubberduck', en: 'Rubber Duck', ku: 'مراوی لاستیکی', emoji: '🦆', category: 'funny' },
  { id: 'snailrace', en: 'Snail Racing', ku: 'پێشبڕکێی هێلکەشەیتانۆکە', emoji: '🐌', category: 'funny' },
  { id: 'cheesemoon', en: 'Cheese Moon', ku: 'مانگی پەنیر', emoji: '🧀', category: 'funny' },
  { id: 'catbox', en: 'Cat in a Box', ku: 'پشیلە لەناو سندوقدا', emoji: '📦', category: 'funny' },
  { id: 'pizzamonster', en: 'Pizza Monster', ku: 'دێوی پیتزا', emoji: '🍕', category: 'funny' },
  { id: 'dogskate', en: 'Dog on Skateboard', ku: 'سەگ لەسەر سکەیتبۆرد', emoji: '🐶', category: 'funny' },
  { id: 'fishsuit', en: 'Fish in a Suit', ku: 'ماسی بە قاتەوە', emoji: '🐟', category: 'funny' },
  { id: 'penguinchef', en: 'Penguin Chef', ku: 'پەنگوینی چێشتلێنەر', emoji: '👨‍🍳', category: 'funny' },
  { id: 'frogking', en: 'Frog King', ku: 'پاشای بۆق', emoji: '👑', category: 'funny' },
  { id: 'sadcloud', en: 'Sad Cloud', ku: 'هەوری دڵتەنگ', emoji: '🌧️', category: 'funny' },
  { id: 'dancingbanana', en: 'Dancing Banana', ku: 'مۆزی سەماکار', emoji: '🍌', category: 'funny' },
  { id: 'coolsun', en: 'Sun with Shades', ku: 'خۆری چاویلکەدار', emoji: '😎', category: 'funny' },
  { id: 'robotpizza', en: 'Robot Eating Pizza', ku: 'ڕۆبۆت پیتزا دەخوات', emoji: '🤖', category: 'funny' },
  { id: 'giantcrab', en: 'Giant Octopus Boat', ku: 'هەشتپێی زەبەلاح و بەلەم', emoji: '🐙', category: 'funny' },
  { id: 'sleepyowl', en: 'Sleepy Owl', ku: 'کوندەپەپووی خەواڵوو', emoji: '🦉', category: 'funny' },
  { id: 'turtlerocket', en: 'Rocket Turtle', ku: 'کیسەڵ بە مووشەکەوە', emoji: '🐢', category: 'funny' },
];

  window.SHARA_DATA = {
    SIZE,
    PAINTINGS,
    WORDS,
    FREE_PALETTE,
    STUDIO_PALETTE,
    BRUSH_STYLES,
    BRUSH_SHAPES,
  };
})();
