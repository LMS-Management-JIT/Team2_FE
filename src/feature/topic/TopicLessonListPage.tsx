import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Filter, Plus, Search, X } from 'lucide-react';
import { toast } from 'sonner';
import { useQuery } from '@tanstack/react-query';
import { Pagination } from '../../components/common/Pagination';
import TopicLessonTable from '../../components/topic-lesson/TopicLessonTable';
import AddTopicLessonModal from '../../components/topic-lesson/AddTopicLessonModal';
import RemoveTopicLessonModal from '../../components/topic-lesson/RemoveTopicLessonModal';
import {
  useAddTopicLesson,
  useRemoveTopicLesson,
  useReorderTopicLessons,
  useTopicLessons,
  type TopicLessonStatus,
} from '../../hooks/useTopicLessons';
import { topicService } from '../../services/topicService';
import type { TopicLessonItem } from '../../services/topicLessonService';

const PAGE_SIZE = 10;

const TopicLessonListPage: React.FC = () => {
  const { topicId = '' } = useParams<{ topicId: string }>();

  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [name, setName] = useState('');
  const [status, setStatus] = useState<TopicLessonStatus | ''>('');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [removeItem, setRemoveItem] = useState<TopicLessonItem | null>(null);

  useEffect(() => {
    const t = window.setTimeout(() => {
      setName(searchInput.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(t);
  }, [searchInput]);

  const queryParams = useMemo(
    () => ({
      topicId,
      page: page - 1,
      size: PAGE_SIZE,
      name: name || undefined,
      status,
    }),
    [topicId, page, name, status],
  );

  const { data: topic } = useQuery({
    queryKey: ['topic', topicId],
    queryFn: () => topicService.getTopicById(topicId),
    enabled: !!topicId,
  });

  const { data, isLoading, isFetching, error } = useTopicLessons(queryParams, !!topicId);
  const addMutation = useAddTopicLesson(topicId);
  const removeMutation = useRemoveTopicLesson(topicId);
  const reorderMutation = useReorderTopicLessons(topicId);

  const lessons = data?.content ?? [];
  const totalPages = data?.totalPages ?? 0;

  const handleAdd = async (lessonId: string) => {
    try {
      await addMutation.mutateAsync(lessonId);
      toast.success('Đã thêm lesson vào topic');
      setIsAddOpen(false);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Không thể thêm lesson';
      toast.error(message);
    }
  };

  const handleRemove = async () => {
    if (!removeItem) return;
    try {
      await removeMutation.mutateAsync(removeItem.lessonId);
      toast.success('Đã gỡ lesson khỏi topic');
      setRemoveItem(null);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Không thể gỡ lesson';
      toast.error(message);
    }
  };

  const handleReorder = async (lessonIds: string[]) => {
    try {
      await reorderMutation.mutateAsync(lessonIds);
      toast.success('Đã cập nhật thứ tự lesson');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Không thể cập nhật thứ tự';
      toast.error(message);
    }
  };

  const handleClearFilters = () => {
    setSearchInput('');
    setName('');
    setStatus('');
    setPage(1);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <Link
            to="/topics"
            className="mb-2 inline-flex items-center gap-1 text-sm text-gray-500 hover:text-orange-600"
          >
            <ArrowLeft size={15} />
            Quay lại Topics
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">
            {topic?.topicName || 'Topic Lessons'}
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Quản lý lesson trong topic · kéo thả để sắp xếp thứ tự
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsFilterOpen((v) => !v)}
            className={[
              'flex h-10 w-10 items-center justify-center rounded text-white',
              isFilterOpen || name || status ? 'bg-orange-600' : 'bg-orange-500 hover:bg-orange-600',
            ].join(' ')}
            aria-label="Bộ lọc"
          >
            <Filter size={18} />
          </button>
          <button
            type="button"
            onClick={() => setIsAddOpen(true)}
            className="inline-flex h-10 items-center gap-1.5 rounded bg-orange-500 px-3 text-sm font-medium text-white hover:bg-orange-600"
          >
            <Plus size={16} />
            Add Lesson
          </button>
        </div>
      </div>

      {isFilterOpen && (
        <div className="mb-5 rounded-lg border border-orange-100 bg-white p-4 shadow-sm">
          <div className="flex flex-col gap-3 md:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Tìm theo tên lesson..."
                className="w-full rounded border border-gray-300 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-orange-500"
              />
            </div>
            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value as TopicLessonStatus | '');
                setPage(1);
              }}
              className="rounded border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-orange-500 md:w-44"
            >
              <option value="">All status</option>
              <option value="PUBLISHED">Published</option>
              <option value="DRAFT">Draft</option>
            </select>
            {(name || status) && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="inline-flex items-center justify-center rounded border border-gray-300 px-3 py-2.5 text-gray-600 hover:bg-gray-50"
              >
                <X size={16} />
              </button>
            )}
          </div>
        </div>
      )}

      {error && (
        <div className="mb-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
          {(error as Error).message || 'Không thể tải danh sách topic lessons'}
        </div>
      )}

      {isLoading ? (
        <div className="rounded border border-gray-200 bg-white p-10 text-center text-sm text-gray-500">
          Đang tải dữ liệu...
        </div>
      ) : (
        <>
          <TopicLessonTable
            data={lessons}
            isReordering={reorderMutation.isPending || isFetching}
            onReorder={handleReorder}
            onRemove={setRemoveItem}
          />
          <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}

      <AddTopicLessonModal
        isOpen={isAddOpen}
        topicId={topicId}
        excludeLessonIds={lessons.map((l) => l.lessonId)}
        isSubmitting={addMutation.isPending}
        onClose={() => setIsAddOpen(false)}
        onSubmit={handleAdd}
      />

      <RemoveTopicLessonModal
        isOpen={!!removeItem}
        lessonName={removeItem?.name || ''}
        onClose={() => setRemoveItem(null)}
        onConfirm={handleRemove}
      />
    </div>
  );
};

export default TopicLessonListPage;
