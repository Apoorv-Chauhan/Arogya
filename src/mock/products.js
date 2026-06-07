// Mock data for ArogyaPoint Tea Product page

const img1 =
  "https://images.pexels.com/photos/5887590/pexels-photo-5887590.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940";
const img2 =
  "https://images.unsplash.com/photo-1572232189109-8462e31c1202?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NTYxODh8MHwxfHNlYXJjaHw0fHx0ZWElMjBwYWNrYWdpbmd8ZW58MHx8fHwxNzgwODA2NjQyfDA&ixlib=rb-4.1.0&q=85";
const img3 =
  "https://images.unsplash.com/photo-1527398317618-b3da8a79e0ca?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NTYxODh8MHwxfHNlYXJjaHwxfHx0ZWElMjBwYWNrYWdpbmd8ZW58MHx8fHwxNzgwODA2NjQyfDA&ixlib=rb-4.1.0&q=85";
const img4 =
  "https://images.pexels.com/photos/27509152/pexels-photo-27509152.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940";
const img5 =
  "https://images.unsplash.com/photo-1651761483492-7d2e26dd3455?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2NDN8MHwxfHNlYXJjaHwxfHxjb2ZmZWUlMjBwYWNrYWdpbmd8ZW58MHx8fHwxNzgwODA2NjQyfDA&ixlib=rb-4.1.0&q=85";
const img6 =
  "https://images.unsplash.com/photo-1672854824277-5c142923c5ee?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2NDN8MHwxfHNlYXJjaHw0fHxjb2ZmZWUlMjBwYWNrYWdpbmd8ZW58MHx8fHwxNzgwODA2NjQyfDA&ixlib=rb-4.1.0&q=85";
const img7 =
  "https://images.unsplash.com/photo-1512372388054-a322888e67a6?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2NDN8MHwxfHNlYXJjaHwzfHxjb2ZmZWUlMjBwYWNrYWdpbmd8ZW58MHx8fHwxNzgwODA2NjQyfDA&ixlib=rb-4.1.0&q=85";
const img8 =
  "https://images.pexels.com/photos/3229967/pexels-photo-3229967.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940";

const names = [
  {
    name: "Phalada Pure & Sure | Organic Coconut Milk-160ml",
    cat: "EXTRA VIRGIN OLIVE OILS",
    img: img1,
  },
  {
    name: "Woodi Peck's Araku Organic Black Coffee Powder \u2013 250 Gram",
    cat: "COFFEE",
    img: img5,
    sale: true,
  },
  {
    name: "Nutriboat Okra Chips \u2013 Spiced & Stormy",
    cat: "SWEETS & SAVOURIES",
    img: img3,
  },
  {
    name: "Woodi Peck's Araku Organic Black Coffee Powder \u2013 250 Gram",
    cat: "COFFEE",
    img: img4,
    sale: true,
  },
  {
    name: "Phalada Pure & Sure | Organic Coconut Milk-160ml",
    cat: "EXTRA VIRGIN OLIVE OILS",
    img: img2,
  },
  {
    name: "Woodi Peck's Araku Organic Black Coffee Powder \u2013 250 Gram",
    cat: "COFFEE",
    img: img6,
    sale: true,
  },
  {
    name: "Nutriboat Okra Chips \u2013 Spiced & Stormy",
    cat: "SWEETS & SAVOURIES",
    img: img7,
  },
  {
    name: "Woodi Peck's Araku Organic Black Coffee Powder \u2013 250 Gram",
    cat: "COFFEE",
    img: img8,
    sale: true,
  },
];

export const products = Array.from({ length: 40 }, (_, i) => {
  const base = names[i % names.length];
  return {
    id: i + 1,
    name: base.name,
    category: base.cat,
    image: base.img,
    sale: !!base.sale,
    rating: 5,
    reviews: 286,
    priceFrom: 1179,
    priceOriginal: 1749,
  };
});

export const totalProducts = 155;
