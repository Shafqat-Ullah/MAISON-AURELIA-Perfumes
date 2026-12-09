export function ProductCardSkeleton() {
  return (
    <div className="rounded-3xl bg-white border border-[#E7DFCE] overflow-hidden animate-pulse">
      <div className="aspect-[4/5] bg-[#EFE7D6]" />
      <div className="p-5 space-y-3">
        <div className="h-3 w-24 bg-[#EFE7D6] rounded" />
        <div className="h-6 w-3/4 bg-[#E6DEC8] rounded" />
        <div className="h-3 w-1/2 bg-[#EFE7D6] rounded" />
        <div className="flex gap-2 pt-2">
          <div className="h-6 w-12 bg-[#EFE7D6] rounded-full" />
          <div className="h-6 w-12 bg-[#EFE7D6] rounded-full" />
          <div className="h-6 w-12 bg-[#EFE7D6] rounded-full" />
        </div>
        <div className="flex justify-between items-center pt-2">
          <div className="h-6 w-24 bg-[#E6DEC8] rounded" />
          <div className="h-9 w-20 bg-[#E6DEC8] rounded-full" />
        </div>
      </div>
    </div>
  );
}
