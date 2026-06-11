const ProductSkeleton = () => (
  <div className="animate-pulse">
    <div className="aspect-[4/5] bg-muted" />
    <div className="pt-5 space-y-2 flex flex-col items-center">
      <div className="h-2 w-16 bg-muted rounded" />
      <div className="h-5 w-40 bg-muted rounded" />
      <div className="h-4 w-20 bg-muted rounded" />
    </div>
  </div>
);

export default ProductSkeleton;