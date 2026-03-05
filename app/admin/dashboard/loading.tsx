export default function Loading() {
  return (
    <div className="p-8 text-white">
      <div className="h-10 w-64 bg-gray-800 rounded animate-pulse mb-6" />
      <div className="bg-[#161B22] border border-gray-800 rounded-xl p-8 max-w-2xl animate-pulse">
        <div className="flex items-center space-x-6">
          <div className="w-24 h-24 rounded-full bg-gray-700" />
          <div className="space-y-2">
            <div className="h-8 w-48 bg-gray-700 rounded" />
            <div className="h-4 w-32 bg-gray-700 rounded" />
          </div>
        </div>
      </div>
      <div className="mt-10 h-10 w-48 bg-gray-800 rounded animate-pulse mb-4" />
      <div className="space-y-3">
        {[1, 2].map((i) => (
          <div
            key={i}
            className="h-32 bg-[#161B22] border border-gray-800 rounded-xl animate-pulse"
          />
        ))}
      </div>
    </div>
  );
}
