(() => {
  'use strict';

  const SIZE = 160;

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
    { id: 'oil', en: 'Oil Paint', ku: 'بۆیاخی ڕۆنی' },
    { id: 'watercolor', en: 'Watercolor', ku: 'بۆیاخی ئاوی' },
    { id: 'acrylic', en: 'Acrylic', ku: 'ئاکریلیک' },
    { id: 'chalk', en: 'Chalk', ku: 'تەباشیر' },
    { id: 'random', en: 'Random', ku: 'هەڕەمەکی' },
  ];

  const PAINTINGS = [
  {
    "id": 0,
    "title": "The Starry Night",
    "titleKu": "شەوی ئەستێرەدار",
    "artist": "Van Gogh",
    "artistKu": "ڤان گۆگ",
    "year": 1889,
    "src": "./paintings/00.png",
    "palette": [
      "#dbb70d",
      "#172ba2",
      "#9fb5c3",
      "#505a12",
      "#5e7c7d",
      "#070817"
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
    "src": "./paintings/01.png",
    "palette": [
      "#ffe46f",
      "#000021",
      "#ac5213",
      "#455d52",
      "#9ca868",
      "#e5a920"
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
    "src": "./paintings/02.png",
    "palette": [
      "#d67807",
      "#3a456a",
      "#a09070",
      "#8e3d2f",
      "#6b6f52",
      "#c26243"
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
    "src": "./paintings/03.png",
    "palette": [
      "#fffffc",
      "#170900",
      "#db664c",
      "#2b76ac",
      "#a7b2b3",
      "#5f5a3e"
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
    "src": "./paintings/04.png",
    "palette": [
      "#002049",
      "#fffff3",
      "#a48278",
      "#2373ab",
      "#ffcb8a"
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
    "src": "./paintings/05.png",
    "palette": [
      "#213615",
      "#fffc85",
      "#bf8f00",
      "#688c7e",
      "#b4c956",
      "#5c8818"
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
    "src": "./paintings/06.png",
    "palette": [
      "#21170b",
      "#d6c79b",
      "#d3501c",
      "#555fb2",
      "#619831",
      "#f3c72a"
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
    "src": "./paintings/07.png",
    "palette": [
      "#000000",
      "#ffffff",
      "#fe3933",
      "#0060bc",
      "#ffe74f"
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
    "src": "./paintings/08.png",
    "palette": [
      "#01120e",
      "#b99478",
      "#3d6864",
      "#dc3f25",
      "#83512b",
      "#73937e"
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
    "src": "./paintings/09.png",
    "palette": [
      "#d1e5c5",
      "#190e09",
      "#9f8333",
      "#658eb2",
      "#405359",
      "#bfcc6a"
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
    "src": "./paintings/10.png",
    "palette": [
      "#080400",
      "#fffddc",
      "#e58200",
      "#7aa28c",
      "#8e180a",
      "#ffdc5e"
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
    "src": "./paintings/11.png",
    "palette": [
      "#e0efce",
      "#000100",
      "#af672f",
      "#3a563f",
      "#edb56a",
      "#8c947f"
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
    "src": "./paintings/12.png",
    "palette": [
      "#000000",
      "#dee1f7",
      "#947b4f",
      "#2c455a",
      "#90a6ba"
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
    "src": "./paintings/13.png",
    "palette": [
      "#efe8d9",
      "#15111c",
      "#b3a218",
      "#5187c5",
      "#7b425e",
      "#da888c"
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
    "src": "./paintings/14.png",
    "palette": [
      "#dccd43",
      "#0f0e0b",
      "#3e7dad",
      "#955700",
      "#0d267a",
      "#918566"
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
    "src": "./paintings/15.png",
    "palette": [
      "#340000",
      "#ffffe4",
      "#de8337",
      "#4e7f4a",
      "#a6aaa6"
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
    "src": "./paintings/16.png",
    "palette": [
      "#0b1d0d",
      "#bec7a7",
      "#b27200",
      "#4e6e78",
      "#781600",
      "#b0b746"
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
    "src": "./paintings/17.png",
    "palette": [
      "#ced193",
      "#18131c",
      "#a95238",
      "#547f79",
      "#544d31",
      "#a29c60"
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
    "src": "./paintings/18.png",
    "palette": [
      "#f0efc9",
      "#000000",
      "#b6563e",
      "#34505f",
      "#e1c755",
      "#80949a"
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
    "src": "./paintings/19.png",
    "palette": [
      "#27110e",
      "#b9b9aa",
      "#aa6e19",
      "#545f75",
      "#bda856",
      "#743105"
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
    "src": "./paintings/20.png",
    "palette": [
      "#d7e9cf",
      "#0a1a1c",
      "#cb5d32",
      "#437d93",
      "#7a0e04",
      "#f2c052"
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
    "src": "./paintings/21.png",
    "palette": [
      "#fff9df",
      "#000000",
      "#367fc2",
      "#cc7638",
      "#485943",
      "#f9db68"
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
    "src": "./paintings/22.png",
    "palette": [
      "#c9c08d",
      "#000000",
      "#905a15",
      "#3e3a2d",
      "#988760",
      "#6d2a07"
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
    "src": "./paintings/23.png",
    "palette": [
      "#fffffd",
      "#1e0a00",
      "#d47b49",
      "#81a3cf",
      "#465c66",
      "#e6cc99"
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
    "src": "./paintings/24.png",
    "palette": [
      "#000000",
      "#fffffa",
      "#d4861f",
      "#7d8abc",
      "#575342",
      "#ffc188"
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
    "src": "./paintings/25.png",
    "palette": [
      "#eff9f0",
      "#050303",
      "#2391bc",
      "#dc6a3a",
      "#9fc68b",
      "#4c6a40"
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
    "src": "./paintings/26.png",
    "palette": [
      "#eae4de",
      "#0c0c00",
      "#a87c41",
      "#474b42",
      "#aca9a0"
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
    "src": "./paintings/27.png",
    "palette": [
      "#ded699",
      "#040402",
      "#c64b00",
      "#524d5b",
      "#a7994b",
      "#691d00"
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
    "src": "./paintings/28.png",
    "palette": [
      "#f7e3bf",
      "#05000f",
      "#a7673f",
      "#3c4754",
      "#aea694",
      "#698377"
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
    "src": "./paintings/29.png",
    "palette": [
      "#fffedc",
      "#1a0200",
      "#e05e3e",
      "#2f60bb",
      "#9baf94"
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
  };
})();
