import { Link } from "wouter";
import { Play, Info } from "lucide-react";
import { ContentItem } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

interface HeroBannerProps {
  content?: ContentItem;
  isLoading?: boolean;
}

export function HeroBanner({ content, isLoading }: HeroBannerProps) {
  if (isLoading || !content) {
    return (
      <div className="relative w-full h-[70vh] md:h-[80vh] bg-muted/20 animate-pulse">
        <Skeleton className="w-full h-full" />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/60 to-transparent flex items-end pb-24 px-8 md:px-16">
          <div className="max-w-2xl space-y-4">
            <Skeleton className="h-12 w-3/4" />
            <Skeleton className="h-6 w-full" />
            <Skeleton className="h-6 w-5/6" />
            <div className="flex gap-4 pt-4">
              <Skeleton className="h-12 w-32" />
              <Skeleton className="h-12 w-32" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[70vh] md:h-[80vh] overflow-hidden">
      {/* Background Image */}
      <div 
        className="absolute inset-0 w-full h-full bg-cover bg-center transition-transform duration-1000 scale-105"
        style={{ backgroundImage: `url(${content.bannerUrl || content.thumbnailUrl})` }}
      />
      
      {/* Cinematic Overlays */}
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-r from-background via-background/60 to-transparent" />
      
      {/* Content */}
      <div className="absolute inset-0 flex items-end pb-24 px-4 md:px-16 container mx-auto">
        <div className="max-w-3xl space-y-4 md:space-y-6 animate-fade-in-up">
          <div className="flex items-center gap-3">
            <span className="px-2 py-1 text-xs font-bold bg-primary/20 text-primary border border-primary/30 rounded uppercase tracking-wider">
              {content.type}
            </span>
            <span className="text-sm font-medium text-muted-foreground uppercase tracking-widest flex items-center gap-2">
              {content.genre}
              <span className="w-1 h-1 rounded-full bg-muted-foreground" />
              {content.releaseYear}
            </span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold font-serif tracking-tight text-white drop-shadow-lg">
            {content.title}
          </h1>
          
          <p className="text-lg md:text-xl text-gray-300 max-w-2xl line-clamp-3 drop-shadow-md leading-relaxed">
            {content.description}
          </p>
          
          <div className="flex items-center gap-4 pt-4">
            <Link href={`/content/${content.id}`}>
              <Button size="lg" className="bg-white text-black hover:bg-white/90 gap-2 h-12 px-8 text-base font-semibold rounded-none">
                <Play className="h-5 w-5 fill-current" />
                Play
              </Button>
            </Link>
            <Link href={`/content/${content.id}`}>
              <Button size="lg" variant="secondary" className="bg-secondary/20 text-white hover:bg-secondary/30 border border-secondary/50 gap-2 h-12 px-8 text-base rounded-none backdrop-blur-sm">
                <Info className="h-5 w-5" />
                More Info
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
