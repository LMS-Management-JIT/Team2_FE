import { Funnel, Plus } from "lucide-react";

type StudentToolbarProps = {
  onAdd: () => void;
};

export default function StudentToolbar({
  onAdd,
}: StudentToolbarProps) {
  return (
    <div className="mb-6 flex items-center justify-between">
      <h1 className="text-2xl font-bold text-gray-800">
        Danh sách học viên
      </h1>

      <div className="flex items-center gap-3">
        <button
          className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-500 text-white shadow-sm transition hover:bg-orange-600"
        >
          <Funnel size={18} />
        </button>

        <button
          onClick={onAdd}
          className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-500 text-white shadow-sm transition hover:bg-orange-600"
        >
          <Plus size={20} />
        </button>
      </div>
    </div>
  );
}