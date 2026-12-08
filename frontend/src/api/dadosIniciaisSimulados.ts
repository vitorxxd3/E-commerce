import type { Order, Product } from "@/types/modelosDaLoja";

export const mockSeedProducts: Product[] = [
  { id: 1, name: "Granola sem açúcar", unit: "400 g", category: "Cereais e grãos", price: "19.90", stock: 14, description: "Aveia, castanhas e sementes tostadas, sem açúcar adicionado. Boa com iogurte natural ou frutas." },
  { id: 2, name: "Aveia em flocos", unit: "500 g", category: "Cereais e grãos", price: "8.90", stock: 30, description: "Flocos de aveia integral para mingau, panquecas, vitaminas e receitas de forno." },
  { id: 3, name: "Quinoa em grãos", unit: "250 g", category: "Cereais e grãos", price: "16.90", stock: 9, description: "Grão versátil e de cozimento rápido, para saladas, bowls ou como acompanhamento." },
  { id: 4, name: "Abacate", unit: "unidade", category: "Frutas e folhas", price: "6.50", stock: 18, description: "Fruta de polpa cremosa, para saladas, torradas ou vitaminas. Amadurece em temperatura ambiente." },
  { id: 5, name: "Banana orgânica", unit: "dúzia", category: "Frutas e folhas", price: "7.90", stock: 0, description: "Banana prata de cultivo orgânico, vendida por dúzia." },
  { id: 6, name: "Mix de folhas", unit: "200 g", category: "Frutas e folhas", price: "9.90", stock: 2, description: "Combinação de folhas lavadas e prontas para servir. Mantenha refrigerado." },
  { id: 7, name: "Castanha-do-pará", unit: "200 g", category: "Snacks", price: "28.90", stock: 3, description: "Castanhas inteiras e sem sal, para lanches e receitas." },
  { id: 8, name: "Pasta de amendoim integral", unit: "450 g", category: "Snacks", price: "24.50", stock: 11, description: "Feita só com amendoim torrado, sem açúcar e sem sal adicionados." },
  { id: 9, name: "Kombucha de gengibre", unit: "300 ml", category: "Bebidas", price: "14.90", stock: 22, description: "Bebida fermentada de chá com gengibre, levemente gaseificada. Sirva gelada." },
  { id: 10, name: "Chá verde", unit: "20 sachês", category: "Bebidas", price: "12.90", stock: 40, description: "Sachês de chá verde para infusão. Deixe em água quente, sem ferver, por 3 minutos." },
  { id: 11, name: "Iogurte natural", unit: "500 g", category: "Laticínios", price: "11.50", stock: 7, description: "Iogurte natural integral, sem açúcar. Mantenha refrigerado." },
  { id: 12, name: "Mel orgânico", unit: "300 g", category: "Mercearia", price: "32.90", stock: 5, description: "Mel orgânico de florada silvestre. Pode cristalizar naturalmente no frio." },
];

export const mockSeedOrders: Order[] = [
  {
    id: 41,
    createdAt: "2026-12-05T18:42:00",
    total: "65.20",
    items: [
      { productId: 1, productName: "Granola sem açúcar", quantity: 1, unitPrice: "19.90", subtotal: "19.90" },
      { productId: 10, productName: "Chá verde", quantity: 2, unitPrice: "12.90", subtotal: "25.80" },
      { productId: 4, productName: "Abacate", quantity: 3, unitPrice: "6.50", subtotal: "19.50" },
    ],
  },
  {
    id: 40,
    createdAt: "2026-12-02T09:15:00",
    total: "68.50",
    items: [
      { productId: 9, productName: "Kombucha de gengibre", quantity: 4, unitPrice: "14.90", subtotal: "59.60" },
      { productId: 2, productName: "Aveia em flocos", quantity: 1, unitPrice: "8.90", subtotal: "8.90" },
    ],
  },
];
