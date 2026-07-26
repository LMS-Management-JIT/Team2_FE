import React, { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, Search, X } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { lessonService } from '../../services/lessonService';

const schema = z.object({
  lessonId: z.string().min(1, 'Vui lòng chọn lesson'),
});

type FormValues = z.infer<typeof schema>;

interface AddTopicLessonModalProps {
  isOpen: boolean;
  topicId: string;
  excludeLessonIds?: string[];
  isSubmitting?: boolean;
  onClose: () => void;
  onSubmit: (lessonId: string) => Promise<void> | void;
}

const AddTopicLessonModal: React.FC<AddTopicLessonModalProps> = ({
  isOpen,
  excludeLessonIds = [],
  isSubmitting,
  onClose,
  onSubmit,
}) => {
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const {
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { lessonId: '' },
  });

  const selectedId = watch('lessonId');

  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => window.clearTimeout(t);
  }, [search]);

  useEffect(() => {
    if (!isOpen) {
      reset({ lessonId: '' });
      setSearch('');
      setDebouncedSearch('');
    }
  }, [isOpen, reset]);

  const { data, isLoading } = useQuery({
    queryKey: ['lessons', 'picker', debouncedSearch],
    queryFn: () => lessonService.getLessons(0, 50, debouncedSearch),
    enabled: isOpen,
  });

  const options = useMemo(() => {
    const exclude = new Set(excludeLessonIds);
    return (data?.data ?? []).filter((l) => l.id && !exclude.has(l.id));
  }, [data, excludeLessonIds]);

  if (!isOpen) return null;

  const submit = handleSubmit(async (values) => {
    await onSubmit(values.lessonId);
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-lg rounded-lg border border-gray-200 bg-white shadow-lg">
        <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
          <h3 className="text-base font-semibold text-gray-900">Add Lesson to Topic</h3>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={submit} className="space-y-4 p-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">Search lesson</label>
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm theo tên lesson..."
                className="w-full rounded border border-gray-300 py-2 pl-8 pr-3 text-sm outline-none focus:border-orange-500"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">Select lesson</label>
            <div className="max-h-56 overflow-y-auto rounded border border-gray-200">
              {isLoading && (
                <p className="px-3 py-6 text-center text-sm text-gray-400">Đang tải lessons...</p>
              )}
              {!isLoading && options.length === 0 && (
                <p className="px-3 py-6 text-center text-sm text-gray-400">Không có lesson phù hợp</p>
              )}
              {!isLoading &&
                options.map((lesson) => {
                  const active = selectedId === lesson.id;
                  return (
                    <button
                      key={lesson.id}
                      type="button"
                      onClick={() => setValue('lessonId', lesson.id, { shouldValidate: true })}
                      className={[
                        'flex w-full items-center justify-between border-b border-gray-100 px-3 py-2.5 text-left last:border-b-0',
                        active ? 'bg-orange-50' : 'hover:bg-gray-50',
                      ].join(' ')}
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-gray-900">{lesson.name}</p>
                        <p className="text-xs text-gray-500">
                          {lesson.type} · {lesson.durationMinutes} mins
                        </p>
                      </div>
                      <span
                        className={[
                          'ml-2 h-4 w-4 shrink-0 rounded-full border',
                          active ? 'border-orange-500 bg-orange-500' : 'border-gray-300',
                        ].join(' ')}
                      />
                    </button>
                  );
                })}
            </div>
            {errors.lessonId && (
              <p className="mt-1 text-xs text-red-500">{errors.lessonId.message}</p>
            )}
          </div>

          <p className="text-xs text-gray-500">Order sẽ được gán tự động khi thêm lesson.</p>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex min-w-[120px] items-center justify-center gap-2 rounded bg-orange-500 px-4 py-2 text-sm font-medium text-white hover:bg-orange-600 disabled:opacity-50"
            >
              {isSubmitting && <Loader2 size={15} className="animate-spin" />}
              Add Lesson
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddTopicLessonModal;
