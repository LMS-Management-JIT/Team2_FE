type TeacherModalProps = {
  open: boolean;
  title?: string;
  children: React.ReactNode;
  onClose: () => void;
};

export default function TeacherModal({
  open,
  title = "Thêm giảng viên",
  children,
  onClose,
}: TeacherModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-[900px] mx-4 sm:mx-0 overflow-y-auto rounded-xl bg-white p-4 sm:p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-gray-800">
            {title}
          </h2>
        </div>

        {children}
      </div>
    </div>
  );
}
