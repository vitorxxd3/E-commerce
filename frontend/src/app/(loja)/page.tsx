import { SecaoDeDestaque } from "@/components/home/SecaoDeDestaque";
import { CarrosselDeCuriosidades } from "@/components/home/CarrosselDeCuriosidades";
import { SecaoDeProdutos } from "@/components/catalog/SecaoDeProdutos";

export default function HomePage() {
  return (
    <>
      <SecaoDeDestaque />
      <CarrosselDeCuriosidades />
      <SecaoDeProdutos />
    </>
  );
}
