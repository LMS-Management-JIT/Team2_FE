import React, { useState } from 'react';
import { Loader2 } from 'lucide-react';

interface RemoveTopicLessonModalProps {
  isOpen: boolean;
  lessonName: string;
  onClose: () => void;
  onConfirm: () => Promise<void> | void;
}

const RemoveTopicLessonModal: React.FC<RemoveTopicLessonModalProps> = ({
  isOpen,
  lessonName,
  onClose,
  onConfirm,
}) => {
  const [isRemoving, setIsRemoving] = useState(false);

  if (!isOpen) return null;

  const handleConfirm = async () => {
    setIsRemoving(true);
    try {
      await onConfirm();
    } finally {
      setIsRemoving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-lg border border-gray-200 bg-white p-5 shadow-lg">
        <h3 className="mb-3 text-lg font-semibold text-gray-900">Gỡ lesson khỏi topic?</h3>
        <p className="mb-5 text-sm text-gray-600">
          Lesson <strong className="text-gray-900">{lessonName}</strong> sẽ bị gỡ khỏi topic.
          Lesson gốc trong library không bị xóa.
        </p>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isRemoving}
            className="rounded border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            Hủy
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={isRemoving}
            className="inline-flex min-w-[110px] items-center justify-center gap-2 rounded bg-red-500 px-4 py-2 text-sm font-medium text-white hover:bg-red-600 disabled:opacity-50"
          >
            {isRemoving && <Loader2 size={15} className="animate-spin" />}
            {isRemoving ? 'Đang gỡ...' : 'Gỡ lesson'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default RemoveTopicLessonModal;
