export default function Loading() {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-full max-w-md p-8 space-y-8 bg-[#161B22] border border-gray-800 rounded-xl shadow-2xl animate-pulse text-center">
        <div className="h-8 w-32 bg-gray-700 rounded mx-auto" />
        <div className="h-4 w-48 bg-gray-700 rounded mx-auto mt-2" />
        <div className="h-12 w-full bg-gray-700 rounded mt-8" />
      </div>
    </div>
  );
}
