import { Product } from "../models/produto";

export const initialProducts = [
  { name: "Abacate", unit: "unidade", category: "Frutas", priceInCents: 650, stock: 18, imageUrl: "/produtos/abacate.webp", description: "Fruta de polpa cremosa, para saladas, torradas ou vitaminas. Amadurece em temperatura ambiente." },
  { name: "Banana orgânica", unit: "dúzia", category: "Frutas", priceInCents: 790, stock: 0, imageUrl: "/produtos/banana-organica.webp", description: "Banana prata de cultivo orgânico, vendida por dúzia." },
  { name: "Mirtilos", unit: "125 g", category: "Frutas", priceInCents: 1590, stock: 6, imageUrl: "/produtos/mirtilos.webp", description: "Frutas pequenas e adocicadas, boas com iogurte, aveia ou direto da caixinha. Mantenha refrigerado." },
  { name: "Laranja-pera", unit: "1 kg", category: "Frutas", priceInCents: 590, stock: 30, imageUrl: "/produtos/laranja-pera.webp", description: "Laranja suculenta e pouco ácida, ótima para suco feito na hora." },
  { name: "Morangos", unit: "250 g", category: "Frutas", priceInCents: 990, stock: 2, imageUrl: "/produtos/morangos.webp", description: "Morangos frescos e selecionados. Lave só na hora de comer para durarem mais." },
  { name: "Alface crespa", unit: "unidade", category: "Verduras e legumes", priceInCents: 390, stock: 22, imageUrl: "/produtos/alface-crespa.webp", description: "Folhas crocantes para saladas e sanduíches. Guarde na geladeira, dentro de um pote." },
  { name: "Espinafre", unit: "maço", category: "Verduras e legumes", priceInCents: 550, stock: 9, imageUrl: "/produtos/espinafre.webp", description: "Folhas macias para refogados, tortas e omeletes." },
  { name: "Rúcula", unit: "maço", category: "Verduras e legumes", priceInCents: 490, stock: 11, imageUrl: "/produtos/rucula.webp", description: "Folhas de sabor levemente picante, boas em saladas e pizzas." },
  { name: "Brócolis", unit: "unidade", category: "Verduras e legumes", priceInCents: 890, stock: 7, imageUrl: "/produtos/brocolis.webp", description: "Brócolis ninja, firme e bem verde. Fica melhor no vapor, por poucos minutos." },
  { name: "Cenoura", unit: "1 kg", category: "Verduras e legumes", priceInCents: 450, stock: 40, imageUrl: "/produtos/cenoura.webp", description: "Cenouras frescas para saladas, sopas e bolos." },
  { name: "Castanha de caju", unit: "200 g", category: "Castanhas", priceInCents: 2790, stock: 3, imageUrl: "/produtos/castanha-de-caju.webp", description: "Castanhas inteiras, torradas e sem sal, para lanches e receitas." },
  { name: "Amêndoas", unit: "150 g", category: "Castanhas", priceInCents: 2990, stock: 12, imageUrl: "/produtos/amendoas.webp", description: "Amêndoas cruas e inteiras. Boas no lanche ou picadas sobre frutas." },
  { name: "Nozes", unit: "150 g", category: "Castanhas", priceInCents: 2490, stock: 1, imageUrl: "/produtos/nozes.webp", description: "Nozes com casca, para quebrar na hora. Guarde em local seco." },
  { name: "Pistache", unit: "100 g", category: "Castanhas", priceInCents: 2190, stock: 8, imageUrl: "/produtos/pistache.webp", description: "Pistache torrado e levemente salgado, com casca." },
  { name: "Mel orgânico", unit: "300 g", category: "Empório", priceInCents: 3290, stock: 5, imageUrl: "/produtos/mel-organico.webp", description: "Mel orgânico de florada silvestre. Pode cristalizar naturalmente no frio." },
  { name: "Tâmaras", unit: "200 g", category: "Empório", priceInCents: 1990, stock: 10, imageUrl: "/produtos/tamaras.webp", description: "Tâmaras macias e naturalmente doces, sem açúcar adicionado." },
];

export async function seedInitialProductsWhenEmpty(): Promise<number> {
  const existingProductCount = await Product.count();
  if (existingProductCount > 0) return 0;
  await Product.bulkCreate(initialProducts);
  return initialProducts.length;
}
