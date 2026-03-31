import { useListContent } from "@workspace/api-client-react";
import { Link } from "wouter";
import { format } from "date-fns";
import { Play } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function BrowseNews() {
  const { data: news, isLoading } = useListContent({ type: "news" });

  return (
    <div className="container mx-auto px-4 md:px-16 py-12 max-w-5xl">
      <div className="mb-12 border-b border-border/50 pb-8">
        <h1 className="text-4xl font-bold font-serif tracking-tight mb-2 text-white flex items-center gap-4">
          <span className="w-4 h-4 rounded-full bg-red-600 animate-pulse" />
          Breaking AI News
        </h1>
        <p className="text-muted-foreground text-lg">
          The latest synthesized global events and AI-generated broadcast journalism.
        </p>
      </div>

      <div className="relative border-l border-border/50 ml-4 md:ml-8 pl-8 md:pl-12 space-y-16">
        {isLoading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="relative">
              <div className="absolute -left-[41px] md:-left-[57px] top-4 w-4 h-4 rounded-full bg-muted border-4 border-background" />
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                <div className="md:col-span-3 pt-2">
                  <Skeleton className="h-4 w-24 mb-2" />
                  <Skeleton className="h-3 w-16" />
                </div>
                <div className="md:col-span-9 space-y-4">
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-48 w-full rounded-md" />
                  <Skeleton className="h-16 w-full" />
                </div>
              </div>
            </div>
          ))
        ) : news?.length ? (
          news.map((item) => (
            <div key={item.id} className="relative group">
              <div className="absolute -left-[41px] md:-left-[57px] top-4 w-4 h-4 rounded-full bg-primary/50 border-4 border-background group-hover:bg-primary transition-colors duration-300" />
              
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                <div className="md:col-span-3 pt-2 text-muted-foreground">
                  <div className="font-mono text-sm tracking-wider uppercase text-primary">
                    {format(new Date(item.createdAt), "MMM dd, yyyy")}
                  </div>
                  <div className="text-xs mt-1">{item.duration} min watch</div>
                  {item.tags && item.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-4">
                      {item.tags.map(tag => (
                        <span key={tag} className="text-[10px] uppercase bg-muted/50 px-2 py-1 rounded">#{tag}</span>
                      ))}
                    </div>
                  )}
                </div>
                
                <div className="md:col-span-9">
                  <Link href={`/content/${item.id}`} className="block group/card">
                    <h2 className="text-2xl font-bold text-white mb-4 group-hover/card:text-primary transition-colors">
                      {item.title}
                    </h2>
                    
                    <div className="relative rounded-lg overflow-hidden aspect-[21/9] mb-4 bg-muted/20 border border-border/30">
                      <img 
                        src={item.bannerUrl || item.thumbnailUrl} 
                        alt={item.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover/card:scale-105 opacity-80 group-hover/card:opacity-100"
                      />
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover/card:opacity-100 transition-opacity">
                        <div className="w-16 h-16 rounded-full bg-primary/90 flex items-center justify-center shadow-lg shadow-primary/20 backdrop-blur-md">
                          <Play className="h-8 w-8 text-white fill-current ml-1" />
                        </div>
                      </div>
                    </div>
                    
                    <p className="text-muted-foreground text-base leading-relaxed line-clamp-3">
                      {item.description}
                    </p>
                  </Link>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="py-20 text-center text-muted-foreground">
            No news broadcasts available at this time.
          </div>
        )}
      </div>
    </div>
  );
}
