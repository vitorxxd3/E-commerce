import type { Order, Product } from "@/types/modelosDaLoja";

export const mockSeedProducts: Product[] = [
  { id: 1, name: "Abacate", unit: "unidade", category: "Frutas", price: "6.50", stock: 18, imageUrl: "/produtos/abacate.webp", description: "Fruta de polpa cremosa, para saladas, torradas ou vitaminas. Amadurece em temperatura ambiente." },
  { id: 2, name: "Banana orgânica", unit: "dúzia", category: "Frutas", price: "7.90", stock: 0, imageUrl: "/produtos/banana-organica.webp", description: "Banana prata de cultivo orgânico, vendida por dúzia." },
  { id: 3, name: "Mirtilos", unit: "125 g", category: "Frutas", price: "15.90", stock: 6, imageUrl: "/produtos/mirtilos.webp", description: "Frutas pequenas e adocicadas, boas com iogurte, aveia ou direto da caixinha. Mantenha refrigerado." },
  { id: 4, name: "Laranja-pera", unit: "1 kg", category: "Frutas", price: "5.90", stock: 30, imageUrl: "/produtos/laranja-pera.webp", description: "Laranja suculenta e pouco ácida, ótima para suco feito na hora." },
  { id: 5, name: "Morangos", unit: "250 g", category: "Frutas", price: "9.90", stock: 2, imageUrl: "/produtos/morangos.webp", description: "Morangos frescos e selecionados. Lave só na hora de comer para durarem mais." },
  { id: 6, name: "Alface crespa", unit: "unidade", category: "Verduras e legumes", price: "3.90", stock: 22, imageUrl: "/produtos/alface-crespa.webp", description: "Folhas crocantes para saladas e sanduíches. Guarde na geladeira, dentro de um pote." },
  { id: 7, name: "Espinafre", unit: "maço", category: "Verduras e legumes", price: "5.50", stock: 9, imageUrl: "/produtos/espinafre.webp", description: "Folhas macias para refogados, tortas e omeletes." },
  { id: 8, name: "Rúcula", unit: "maço", category: "Verduras e legumes", price: "4.90", stock: 11, imageUrl: "/produtos/rucula.webp", description: "Folhas de sabor levemente picante, boas em saladas e pizzas." },
  { id: 9, name: "Brócolis", unit: "unidade", category: "Verduras e legumes", price: "8.90", stock: 7, imageUrl: "/produtos/brocolis.webp", description: "Brócolis ninja, firme e bem verde. Fica melhor no vapor, por poucos minutos." },
  { id: 10, name: "Cenoura", unit: "1 kg", category: "Verduras e legumes", price: "4.50", stock: 40, imageUrl: "/produtos/cenoura.webp", description: "Cenouras frescas para saladas, sopas e bolos." },
  { id: 11, name: "Castanha de caju", unit: "200 g", category: "Castanhas", price: "27.90", stock: 3, imageUrl: "/produtos/castanha-de-caju.webp", description: "Castanhas inteiras, torradas e sem sal, para lanches e receitas." },
  { id: 12, name: "Amêndoas", unit: "150 g", category: "Castanhas", price: "29.90", stock: 12, imageUrl: "/produtos/amendoas.webp", description: "Amêndoas cruas e inteiras. Boas no lanche ou picadas sobre frutas." },
  { id: 13, name: "Nozes", unit: "150 g", category: "Castanhas", price: "24.90", stock: 1, imageUrl: "/produtos/nozes.webp", description: "Nozes com casca, para quebrar na hora. Guarde em local seco." },
  { id: 14, name: "Pistache", unit: "100 g", category: "Castanhas", price: "21.90", stock: 8, imageUrl: "/produtos/pistache.webp", description: "Pistache torrado e levemente salgado, com casca." },
  { id: 15, name: "Mel orgânico", unit: "300 g", category: "Empório", price: "32.90", stock: 5, imageUrl: "/produtos/mel-organico.webp", description: "Mel orgânico de florada silvestre. Pode cristalizar naturalmente no frio." },
  { id: 16, name: "Tâmaras", unit: "200 g", category: "Empório", price: "19.90", stock: 10, imageUrl: "/produtos/tamaras.webp", description: "Tâmaras macias e naturalmente doces, sem açúcar adicionado." },
];

export const mockSeedOrders: Order[] = [
  {
    id: 41,
    createdAt: "2026-12-05T18:42:00",
    total: "61.40",
    items: [
      { productId: 1, productName: "Abacate", quantity: 3, unitPrice: "6.50", subtotal: "19.50" },
      { productId: 15, productName: "Mel orgânico", quantity: 1, unitPrice: "32.90", subtotal: "32.90" },
      { productId: 10, productName: "Cenoura", quantity: 2, unitPrice: "4.50", subtotal: "9.00" },
    ],
  },
  {
    id: 40,
    createdAt: "2026-12-02T09:15:00",
    total: "59.70",
    items: [
      { productId: 11, productName: "Castanha de caju", quantity: 1, unitPrice: "27.90", subtotal: "27.90" },
      { productId: 3, productName: "Mirtilos", quantity: 2, unitPrice: "15.90", subtotal: "31.80" },
    ],
  },
];
