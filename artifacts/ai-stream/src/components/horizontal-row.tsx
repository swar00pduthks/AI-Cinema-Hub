import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ContentItem } from "@workspace/api-client-react";
import { ContentCard, ContentCardSkeleton } from "./content-card";

interface HorizontalRowProps {
  title: string;
  items?: ContentItem[];
  isLoading?: boolean;
  emptyMessage?: string;
}

export function HorizontalRow({ title, items, isLoading, emptyMessage = "No content available." }: HorizontalRowProps) {
  const rowRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (rowRef.current) {
      const { scrollLeft, clientWidth } = rowRef.current;
      const scrollTo = direction === 'left' ? scrollLeft - clientWidth * 0.75 : scrollLeft + clientWidth * 0.75;
      rowRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
    }
  };

  if (!isLoading && (!items || items.length === 0)) {
    return (
      <div className="py-6 container mx-auto px-4 md:px-16">
        <h2 className="text-2xl font-bold text-white mb-4 tracking-tight">{title}</h2>
        <div className="flex items-center justify-center h-32 bg-muted/10 rounded-lg border border-border/50">
          <p className="text-muted-foreground">{emptyMessage}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="py-6 container mx-auto px-4 md:px-16 relative group">
      <h2 className="text-xl md:text-2xl font-bold text-white mb-4 tracking-tight">{title}</h2>
      
      <div className="relative">
        {/* Left scroll button */}
        <button 
          onClick={() => scroll('left')}
          className="absolute left-0 top-0 bottom-0 z-40 w-12 bg-black/50 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center -ml-4 md:-ml-12 hover:bg-black/80 hover:text-primary"
          aria-label="Scroll left"
        >
          <ChevronLeft className="h-8 w-8" />
        </button>

        {/* Scrollable Container */}
        <div 
          ref={rowRef}
          className="flex gap-4 overflow-x-auto hide-scrollbar snap-x snap-mandatory py-4 -my-4 px-1"
        >
          {isLoading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex-none w-[280px] md:w-[320px] snap-start">
                <ContentCardSkeleton />
              </div>
            ))
          ) : (
            items?.map((item) => (
              <div key={item.id} className="flex-none w-[280px] md:w-[320px] snap-start">
                <ContentCard content={item} />
              </div>
            ))
          )}
        </div>

        {/* Right scroll button */}
        <button 
          onClick={() => scroll('right')}
          className="absolute right-0 top-0 bottom-0 z-40 w-12 bg-black/50 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center -mr-4 md:-mr-12 hover:bg-black/80 hover:text-primary"
          aria-label="Scroll right"
        >
          <ChevronRight className="h-8 w-8" />
        </button>
      </div>
    </div>
  );
}
