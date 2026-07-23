import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Filter, Plus, Search, X } from 'lucide-react';
import { toast } from 'sonner';
import { Pagination } from '../../components/common/Pagination';
import { useTopic } from '../../hooks/useTopic';
import type { TopicResponse } from '../../services/topicService';

const PAGE_SIZE = 10;

const formatDuration = (minutes: number) => {
  if (!minutes) return '0m';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
};

const TopicListPage: React.FC = () => {
  const navigate = useNavigate();
  const { topics, totalPages, isLoading, error, fetchTopics } = useTopic();

  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [name, setName] = useState('');
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => {
      setName(searchInput.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(t);
  }, [searchInput]);

  useEffect(() => {
    fetchTopics({ page, size: PAGE_SIZE, name: name || undefined });
  }, [fetchTopics, page, name]);

  const handleOpenLessons = (topic: TopicResponse) => {
    navigate(`/topics/${topic.id}/lessons`);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">Topics</h1>
          <p className="mt-1 text-sm text-gray-500">
            Click một topic để quản lý lesson (thêm, gỡ, sắp xếp).
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsFilterOpen((v) => !v)}
            className={[
              'flex h-10 w-10 items-center justify-center rounded text-white',
              isFilterOpen || name ? 'bg-orange-600' : 'bg-orange-500 hover:bg-orange-600',
            ].join(' ')}
            aria-label="Bộ lọc"
          >
            <Filter size={18} />
          </button>
          <button
            type="button"
            onClick={() => toast.info('Tính năng tạo topic sẽ được bổ sung')}
            className="inline-flex h-10 items-center gap-1.5 rounded bg-orange-500 px-3 text-sm font-medium text-white hover:bg-orange-600"
          >
            <Plus size={16} />
            New Topic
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
                placeholder="Tìm theo tên topic..."
                className="w-full rounded border border-gray-300 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-orange-500"
              />
            </div>
            {name && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput('');
                  setName('');
                  setPage(1);
                }}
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
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded border border-orange-200 bg-white">
        {isLoading ? (
          <div className="p-10 text-center text-sm text-gray-500">Đang tải topics...</div>
        ) : topics.length === 0 ? (
          <div className="p-10 text-center text-sm text-gray-500">Chưa có topic nào</div>
        ) : (
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="bg-orange-500 text-white">
              <tr>
                <th className="w-14 px-4 py-3 text-center font-medium">STT</th>
                <th className="px-4 py-3 font-medium">Topic Name</th>
                <th className="w-28 px-4 py-3 text-center font-medium">Lessons</th>
                <th className="w-28 px-4 py-3 text-center font-medium">Duration</th>
                <th className="w-28 px-4 py-3 text-center font-medium">Status</th>
                <th className="w-36 px-4 py-3 text-center font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {topics.map((topic, index) => (
                <tr
                  key={topic.id}
                  onClick={() => handleOpenLessons(topic)}
                  className="cursor-pointer border-b border-gray-100 hover:bg-orange-50"
                >
                  <td className="px-4 py-3 text-center text-gray-500">
                    {(page - 1) * PAGE_SIZE + index + 1}
                  </td>
                  <td className="px-4 py-3 font-medium text-gray-900">{topic.name}</td>
                  <td className="px-4 py-3 text-center text-gray-600">{topic.lessonCount}</td>
                  <td className="px-4 py-3 text-center text-gray-600">
                    {formatDuration(topic.totalDurationMinutes)}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span
                      className={[
                        'inline-block rounded px-2 py-0.5 text-[11px] font-semibold',
                        topic.status === 'PUBLISHED'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-gray-200 text-gray-600',
                      ].join(' ')}
                    >
                      {topic.status === 'PUBLISHED' ? 'Published' : 'Draft'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenLessons(topic);
                      }}
                      className="inline-flex items-center gap-1 rounded bg-orange-100 px-2.5 py-1.5 text-xs font-medium text-orange-700 hover:bg-orange-200"
                    >
                      <BookOpen size={14} />
                      Lessons
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
    </div>
  );
};

export default TopicListPage;
