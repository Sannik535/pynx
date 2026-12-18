import Categories from "@/components/home/Categories";
import Featured from "@/components/home/Featured";
import Hero from "@/components/home/Hero";
import NewArrivals from "@/components/home/Newarrivals";
import Services from "@/components/home/Services";
import Trending from "@/components/home/Trending";
import { getDailyTrendingProducts } from "@/lib/products";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const trendingProducts = await getDailyTrendingProducts(4);

  return (
    <main>
      <Hero />
      <Categories />
      <Trending products={trendingProducts} />
      <NewArrivals />
      <Featured />
      <Services />
    </main>
  );
}
