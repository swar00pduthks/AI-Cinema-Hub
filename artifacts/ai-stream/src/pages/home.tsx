import { useGetFeaturedContent, useGetTrendingContent, useGetNewReleases, useListContent } from "@workspace/api-client-react";
import { HeroBanner } from "@/components/hero-banner";
import { HorizontalRow } from "@/components/horizontal-row";

export default function Home() {
  const { data: featured, isLoading: isLoadingFeatured } = useGetFeaturedContent();
  const { data: trending, isLoading: isLoadingTrending } = useGetTrendingContent();
  const { data: newReleases, isLoading: isLoadingNew } = useGetNewReleases();
  
  const { data: series, isLoading: isLoadingSeries } = useListContent({ type: "series" });
  const { data: movies, isLoading: isLoadingMovies } = useListContent({ type: "movie" });
  const { data: news, isLoading: isLoadingNews } = useListContent({ type: "news" });

  const topFeatured = featured?.[0];

  return (
    <div className="flex flex-col min-h-screen pb-20">
      <HeroBanner content={topFeatured} isLoading={isLoadingFeatured} />
      
      <div className="space-y-8 -mt-20 md:-mt-32 relative z-10">
        <HorizontalRow 
          title="Trending Now" 
          items={trending} 
          isLoading={isLoadingTrending} 
        />
        
        <HorizontalRow 
          title="New Releases" 
          items={newReleases} 
          isLoading={isLoadingNew} 
        />
        
        <HorizontalRow 
          title="Cinematic AI Series" 
          items={series} 
          isLoading={isLoadingSeries} 
        />
        
        <HorizontalRow 
          title="Blockbuster AI Movies" 
          items={movies} 
          isLoading={isLoadingMovies} 
        />
        
        <HorizontalRow 
          title="Breaking AI News" 
          items={news} 
          isLoading={isLoadingNews} 
        />
      </div>
    </div>
  );
}
