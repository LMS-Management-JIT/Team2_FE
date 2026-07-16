import React from 'react';
import { Plus, Search } from 'lucide-react';
import type { TopicResponse } from '../../services/topicService';
import MiniPagination from '../common/MiniPagination';

interface TopicSidebarProps {
  topics: TopicResponse[];
  selectedTopicId: string | null;
  search: string;
  isLoading: boolean;
  currentPage: number;
  totalPages: number;
  onSearchChange: (value: string) => void;
  onSelect: (topic: TopicResponse) => void;
  onCreate: () => void;
  onPageChange: (page: number) => void;
}

const formatDuration = (minutes: number) => {
  if (!minutes) return '0h';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
};

const TopicSidebar: React.FC<TopicSidebarProps> = ({
  topics,
  selectedTopicId,
  search,
  isLoading,
  currentPage,
  totalPages,
  onSearchChange,
  onSelect,
  onCreate,
  onPageChange,
}) => {
  return (
    <aside className="flex h-full w-full flex-col border-r border-gray-200 bg-white lg:w-64">
      <div className="flex items-center justify-between border-b border-gray-200 px-3 py-3">
        <h2 className="text-sm font-semibold text-gray-900">Topics</h2>
        <button
          type="button"
          onClick={onCreate}
          className="inline-flex items-center gap-1 rounded bg-orange-500 px-2 py-1 text-xs font-medium text-white hover:bg-orange-600"
        >
          <Plus size={14} />
          New
        </button>
      </div>

      <div className="border-b border-gray-200 p-3">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
          <input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search Topic..."
            className="w-full rounded border border-gray-300 py-1.5 pl-8 pr-2 text-sm outline-none focus:border-orange-500"
          />
        </div>
      </div>

      <div className="flex-1 space-y-1 overflow-y-auto p-2">
        {isLoading && <p className="py-6 text-center text-sm text-gray-400">Đang tải...</p>}

        {!isLoading && topics.length === 0 && (
          <p className="py-6 text-center text-sm text-gray-400">Chưa có topic</p>
        )}

        {!isLoading &&
          topics.map((topic) => {
            const selected = topic.id === selectedTopicId;
            return (
              <button
                key={topic.id}
                type="button"
                onClick={() => onSelect(topic)}
                className={[
                  'w-full rounded border px-2.5 py-2 text-left',
                  selected
                    ? 'border-orange-400 bg-orange-50'
                    : 'border-gray-200 bg-white hover:bg-gray-50',
                ].join(' ')}
              >
                <p className="truncate text-sm font-medium text-gray-900">{topic.name}</p>
                <p className="mt-0.5 text-xs text-gray-500">
                  {topic.lessonCount} Lessons · {formatDuration(topic.totalDurationMinutes)}
                </p>
                <span
                  className={[
                    'mt-1 inline-block rounded px-1.5 py-0.5 text-[10px] font-medium',
                    topic.status === 'PUBLISHED'
                      ? 'bg-green-100 text-green-700'
                      : 'bg-gray-200 text-gray-600',
                  ].join(' ')}
                >
                  {topic.status === 'PUBLISHED' ? 'Published' : 'Draft'}
                </span>
              </button>
            );
          })}
      </div>

      <MiniPagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={onPageChange}
      />
    </aside>
  );
};

export default TopicSidebar;
