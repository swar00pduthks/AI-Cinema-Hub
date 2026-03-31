import { useState } from "react";
import { useListContent, useListGenres } from "@workspace/api-client-react";
import { ContentCard, ContentCardSkeleton } from "@/components/content-card";
import { cn } from "@/lib/utils";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";

export default function BrowseMovies() {
  const [selectedGenre, setSelectedGenre] = useState<string | undefined>();
  
  const { data: genres } = useListGenres();
  const { data: movies, isLoading } = useListContent({ 
    type: "movie", 
    ...(selectedGenre ? { genre: selectedGenre } : {}) 
  });

  return (
    <div className="container mx-auto px-4 md:px-16 py-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-8">
        <div>
          <h1 className="text-4xl font-bold font-serif tracking-tight mb-2 text-white">Movies</h1>
          <p className="text-muted-foreground max-w-xl">
            Immerse yourself in feature-length cinematic experiences generated entirely by AI. 
            From breathtaking sci-fi to gripping dramas.
          </p>
        </div>
      </div>

      {/* Genre Filters */}
      <div className="mb-10">
        <ScrollArea className="w-full whitespace-nowrap">
          <div className="flex w-max space-x-2 p-1">
            <button
              onClick={() => setSelectedGenre(undefined)}
              className={cn(
                "px-4 py-2 rounded-full text-sm font-medium transition-all",
                !selectedGenre 
                  ? "bg-white text-black hover:bg-white/90" 
                  : "bg-muted/50 text-white hover:bg-muted"
              )}
            >
              All Genres
            </button>
            {genres?.map((genre) => (
              <button
                key={genre.id}
                onClick={() => setSelectedGenre(genre.name)}
                className={cn(
                  "px-4 py-2 rounded-full text-sm font-medium transition-all",
                  selectedGenre === genre.name 
                    ? "bg-white text-black hover:bg-white/90" 
                    : "bg-muted/50 text-white hover:bg-muted border border-border/50"
                )}
              >
                {genre.name}
              </button>
            ))}
          </div>
          <ScrollBar orientation="horizontal" className="hidden" />
        </ScrollArea>
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
        {isLoading ? (
          Array.from({ length: 10 }).map((_, i) => (
            <ContentCardSkeleton key={i} />
          ))
        ) : movies?.length ? (
          movies.map((movie) => (
            <ContentCard key={movie.id} content={movie} />
          ))
        ) : (
          <div className="col-span-full flex flex-col items-center justify-center py-20 text-center">
            <div className="h-24 w-24 rounded-full bg-muted/20 flex items-center justify-center mb-4">
              <span className="text-3xl">🎬</span>
            </div>
            <h3 className="text-xl font-bold text-white mb-2">No movies found</h3>
            <p className="text-muted-foreground">We couldn't find any movies matching your filters.</p>
          </div>
        )}
      </div>
    </div>
  );
}
