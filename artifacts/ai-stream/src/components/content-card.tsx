import { Link } from "wouter";
import { Play } from "lucide-react";
import { ContentItem } from "@workspace/api-client-react";
import { cn } from "@/lib/utils";

interface ContentCardProps {
  content: ContentItem;
  className?: string;
}

export function ContentCard({ content, className }: ContentCardProps) {
  return (
    <Link href={`/content/${content.id}`} className={cn("group block relative rounded-md overflow-hidden aspect-[16/9] bg-muted/30 transition-all duration-300 hover:scale-105 hover:z-10 shadow-lg hover:shadow-primary/20", className)}>
      <img 
        src={content.thumbnailUrl} 
        alt={content.title}
        className="w-full h-full object-cover transition-opacity duration-300 group-hover:opacity-60"
        loading="lazy"
      />
      
      {/* Badges */}
      <div className="absolute top-2 left-2 flex gap-2 z-20">
        <span className="px-2 py-0.5 text-[10px] font-bold bg-black/60 text-white backdrop-blur-md rounded-sm uppercase tracking-wider border border-white/10">
          {content.type}
        </span>
      </div>

      <div className="absolute top-2 right-2 flex gap-2 z-20">
        {content.isTrending && (
          <span className="px-2 py-0.5 text-[10px] font-bold bg-primary/80 text-white backdrop-blur-md rounded-sm uppercase tracking-wider">
            Trending
          </span>
        )}
      </div>

      {/* Hover Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
        <div className="transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
          <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center mb-3 shadow-[0_0_15px_rgba(225,29,72,0.5)]">
            <Play className="h-5 w-5 text-white fill-current ml-1" />
          </div>
          <h3 className="font-bold text-white text-lg leading-tight line-clamp-1">{content.title}</h3>
          <div className="flex items-center gap-2 text-xs text-gray-300 mt-1">
            <span className="text-green-400 font-semibold">{content.rating || 'NR'}</span>
            <span>{content.releaseYear}</span>
            <span>{content.duration ? `${content.duration}m` : 'N/A'}</span>
            <span className="border border-gray-500 px-1 rounded text-[10px] uppercase">{content.genre}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}

export function ContentCardSkeleton() {
  return (
    <div className="relative rounded-md overflow-hidden aspect-[16/9] bg-muted animate-pulse border border-border/50">
    </div>
  );
}
