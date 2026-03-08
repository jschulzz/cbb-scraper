// Define the "Props" (the inputs the component needs)
interface StatCardProps {
  label: string; // e.g., "Pending"
  value: number; // e.g., 142
  color: string; // e.g., "text-green-500"
}

export function StatCard({ label, value, color }: StatCardProps) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4 shadow">
      {/* The Label: Small, gray, and uppercase for a "pro" dashboard look */}
      <div className="text-xs font-bold tracking-wider text-gray-500 uppercase">
        {label}
      </div>

      {/* The Value: Large and monospace so numbers don't "jump" when they change */}
      <div className={`mt-1 font-mono text-3xl font-semibold ${color}`}>
        {value.toLocaleString()}
      </div>
    </div>
  );
}
