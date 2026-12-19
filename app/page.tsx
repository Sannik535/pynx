import Categories from "@/components/home/Categories";
import Featured from "@/components/home/Featured";
import Hero from "@/components/home/Hero";
import NewArrivals from "@/components/home/Newarrivals";
import Services from "@/components/home/Services";
import Trending from "@/components/home/Trending";
import { getHomepageCategories, getDailyTrendingProducts, getLatestProducts, getWeeklyCreatorCollection } from "@/lib/products";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [categories, trendingProducts, latestProducts, creatorCollection] = await Promise.all([
    getHomepageCategories(),
    getDailyTrendingProducts(4),
    getLatestProducts(4),
    getWeeklyCreatorCollection(),
  ]);

  return (
    <main>
      <Hero />
      <Categories categories={categories} />
      <Trending products={trendingProducts} />
      <NewArrivals products={latestProducts} />
      <Featured collection={creatorCollection} />
      <Services />
    </main>
  );
}
