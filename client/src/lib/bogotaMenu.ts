export type MenuItem = { name: string; price: number; description?: string };
export type MenuCategory = { name: string; items: MenuItem[] };

export const bogotaMenu: MenuCategory[] = [
  {
    name: "Crispy",
    items: [
      { name: "Sandwich Crispy", price: 250 },
      { name: "Burger Crispy", price: 250 },
      { name: "Tacos Crispy", price: 500 },
      { name: "Riz Crispy", price: 500 },
    ],
  },
  {
    name: "Box",
    items: [
      { name: "3 Piece Tenders", price: 500 },
      { name: "6 Piece Tenders", price: 900 },
      { name: "9 Piece Tenders", price: 1300 },
    ],
  },
  {
    name: "Poutine",
    items: [
      { name: "Le Classic", price: 500, description: "Frite épicé + Poulet pané + Sauce fromagère" },
      { name: "Cheese Lovers", price: 700, description: "Frite épicé + Poulet pané + gruyère + camembert + Sauce fromagère" },
      { name: "Spicy", price: 600, description: "Frite épicé + Poulet pané + Sauce fromagère + Sauce piquante" },
      { name: "Fumant", price: 600, description: "Frite épicé + Poulet pané + Sauce fromagère + Sauce fumé" },
    ],
  },
  {
    name: "Shawarma — Poulet",
    items: [
      { name: "Sandwich Shawarma", price: 250 },
      { name: "Shawarma Doublé", price: 350 },
      { name: "Shawarma Sans frites", price: 350 },
      { name: "Shawarma 3 Fromages", price: 400 },
      { name: "Shawarma Vegetarian", price: 300 },
      { name: "Shawarma Fermier", price: 350 },
      { name: "Shawarma Fumé", price: 300 },
      { name: "Tacos Shawarma", price: 400 },
      { name: "Plats Shawarma", price: 500 },
      { name: "Poutine Shawarma", price: 500 },
      { name: "Riz Shawarma", price: 500 },
      { name: "Burger Shawarma", price: 250 },
    ],
  },
  {
    name: "Shawarma — Mixte",
    items: [
      { name: "Shawarma Mixte", price: 350 },
      { name: "Mixte Doublé", price: 450 },
      { name: "Mixte 3 Fromage", price: 500 },
      { name: "Tacos", price: 550 },
      { name: "Poutine Mixte", price: 650 },
      { name: "Plats Mixte", price: 750 },
      { name: "Riz Shawarma Mixte", price: 650 },
      { name: "Burger Mixte", price: 350 },
    ],
  },
  {
    name: "Shawarma — Veau",
    items: [
      { name: "Shawarma Veau", price: 450 },
      { name: "Veau 3 Fromages", price: 600 },
      { name: "Tacos", price: 700 },
      { name: "Poutine Veau", price: 700 },
      { name: "Plat", price: 1000 },
      { name: "Riz Shawarma Veau", price: 700 },
      { name: "Burger", price: 500 },
    ],
  },
];
