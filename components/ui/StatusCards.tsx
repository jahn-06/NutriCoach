export function LoadingCard({ message }: { message: string }) {
  return (
    <div className="card mt-6 text-center py-10">
      <div className="text-3xl mb-3 animate-spin inline-block">🌿</div>
      <p className="text-gray-500 text-sm">{message}</p>
    </div>
  );
}

export function ErrorCard({ message }: { message: string }) {
  return (
    <div className="mt-4 bg-red-50 border border-red-100 rounded-xl px-4 py-3">
      <p className="text-red-700 text-sm">⚠️ {message}</p>
    </div>
  );
}

export function NutritionGrid({
  items,
}: {
  items: { label: string; value: string }[];
}) {
  return (
    <div className="grid grid-cols-4 gap-2 my-4">
      {items.map((item) => (
        <div
          key={item.label}
          className="bg-gray-50 rounded-xl p-3 text-center"
        >
          <div className="text-base font-medium text-gray-900">{item.value}</div>
          <div className="text-xs text-gray-400 mt-0.5">{item.label}</div>
        </div>
      ))}
    </div>
  );
}
