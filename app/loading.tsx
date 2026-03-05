export default function Loading() {
  return (
    <div className="mt-4 space-y-4">
      <div className="h-32 bg-[#21252C] rounded-lg animate-pulse" />
      <div className="h-8 w-48 bg-gray-800 rounded animate-pulse" />
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-24 bg-[#21252C] rounded-lg animate-pulse" />
        ))}
      </div>
    </div>
  );
}
