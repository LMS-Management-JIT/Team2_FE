import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import TopicSidebar from '../../components/topic/TopicSidebar';
import TopicLessonPanel from '../../components/lesson/TopicLessonPanel';
import LessonLibrary from '../../components/lesson/LessonLibrary';
import { useTopic } from '../../hooks/useTopic';
import { useLesson } from '../../hooks/useLesson';
import type { TopicResponse } from '../../services/topicService';
import type { LessonResponse } from '../../services/lessonService';

const TOPIC_PAGE_SIZE = 10;
const LESSON_PAGE_SIZE = 10;

const TopicListPage: React.FC = () => {
  const {
    topics,
    totalPages: topicTotalPages,
    isLoading: topicsLoading,
    error: topicsError,
    fetchTopics,
  } = useTopic();
  const {
    topicLessons,
    libraryLessons,
    libraryTotalPages,
    isLoading: lessonsLoading,
    isLibraryLoading,
    error: lessonsError,
    setTopicLessons,
    fetchLessonsByTopic,
    fetchLessonLibrary,
    saveOrder,
    assignToTopic,
  } = useLesson();

  const [selectedTopic, setSelectedTopic] = useState<TopicResponse | null>(null);
  const [topicSearch, setTopicSearch] = useState('');
  const [topicSearchQuery, setTopicSearchQuery] = useState('');
  const [lessonSearch, setLessonSearch] = useState('');
  const [lessonSearchQuery, setLessonSearchQuery] = useState('');
  const [topicPage, setTopicPage] = useState(1);
  const [lessonPage, setLessonPage] = useState(1);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [libraryDragLesson, setLibraryDragLesson] = useState<LessonResponse | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setTopicSearchQuery(topicSearch.trim());
      setTopicPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [topicSearch]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setLessonSearchQuery(lessonSearch.trim());
      setLessonPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [lessonSearch]);

  useEffect(() => {
    fetchTopics({
      page: topicPage,
      size: TOPIC_PAGE_SIZE,
      name: topicSearchQuery || undefined,
    });
  }, [fetchTopics, topicPage, topicSearchQuery]);

  useEffect(() => {
    fetchLessonLibrary({
      page: lessonPage,
      size: LESSON_PAGE_SIZE,
      name: lessonSearchQuery || undefined,
    });
  }, [fetchLessonLibrary, lessonPage, lessonSearchQuery]);

  useEffect(() => {
    if (selectedTopic?.id) {
      fetchLessonsByTopic(selectedTopic.id);
    } else {
      setTopicLessons([]);
    }
  }, [selectedTopic?.id, fetchLessonsByTopic, setTopicLessons]);

  const visibleLibrary = useMemo(() => {
    const assignedIds = new Set(topicLessons.map((l) => l.id));
    return libraryLessons.filter((l) => !assignedIds.has(l.id));
  }, [libraryLessons, topicLessons]);

  const handleSelectTopic = useCallback((topic: TopicResponse) => {
    setSelectedTopic(topic);
  }, []);

  const handleCreateTopic = () => {
    toast.info('Tính năng tạo topic sẽ được bổ sung');
  };

  const handleAddLesson = () => {
    toast.info('Tính năng tạo lesson sẽ được bổ sung');
  };

  const handleSaveOrder = async () => {
    if (!selectedTopic) return;
    const result = await saveOrder(
      selectedTopic.id,
      topicLessons.map((l) => l.id),
    );
    if (result.success) {
      toast.success('Đã lưu thứ tự lesson');
    } else {
      toast.error(result.message || 'Không thể lưu thứ tự');
    }
  };

  const handleAssign = async (lesson: LessonResponse) => {
    if (!selectedTopic) {
      toast.error('Chọn topic trước khi gán lesson');
      return;
    }
    if (topicLessons.some((l) => l.id === lesson.id)) {
      toast.info('Lesson đã có trong topic');
      return;
    }

    const result = await assignToTopic(selectedTopic.id, lesson.id);
    if (result.success) {
      setTopicLessons([...topicLessons, lesson]);
      toast.success(`Đã thêm "${lesson.name}" vào topic`);
    } else {
      setTopicLessons([...topicLessons, lesson]);
      toast.warning(result.message || 'API gán lesson chưa sẵn sàng — đã thêm local');
    }
  };

  const handleReorderDragStart = (index: number) => {
    setDragIndex(index);
  };

  const handleReorderDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    setDragOverIndex(index);
  };

  const handleReorderDrop = (index: number) => {
    if (dragIndex === null || dragIndex === index) {
      setDragIndex(null);
      setDragOverIndex(null);
      return;
    }
    const next = [...topicLessons];
    const [moved] = next.splice(dragIndex, 1);
    next.splice(index, 0, moved);
    setTopicLessons(next);
    setDragIndex(null);
    setDragOverIndex(null);
  };

  const handleReorderDragEnd = () => {
    setDragIndex(null);
    setDragOverIndex(null);
  };

  const handleLibraryDragStart = (lesson: LessonResponse) => {
    setLibraryDragLesson(lesson);
  };

  const handlePanelDropFromLibrary = async () => {
    if (libraryDragLesson) {
      await handleAssign(libraryDragLesson);
      setLibraryDragLesson(null);
    }
  };

  return (
    <div className="-m-3 flex h-[calc(100vh-4rem-1.5rem)] min-h-[520px] flex-col overflow-hidden rounded border border-gray-200 bg-white sm:-m-6 sm:h-[calc(100vh-4rem-3rem)]">
      {(topicsError || lessonsError) && (
        <div className="border-b border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
          {topicsError || lessonsError}
        </div>
      )}

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <div className="h-56 shrink-0 border-b border-gray-200 lg:h-auto lg:border-b-0">
          <TopicSidebar
            topics={topics}
            selectedTopicId={selectedTopic?.id ?? null}
            search={topicSearch}
            isLoading={topicsLoading}
            currentPage={topicPage}
            totalPages={topicTotalPages}
            onSearchChange={setTopicSearch}
            onSelect={handleSelectTopic}
            onCreate={handleCreateTopic}
            onPageChange={setTopicPage}
          />
        </div>

        <div
          className="min-h-0 min-w-0 flex-1"
          onDragOver={(e) => e.preventDefault()}
          onDrop={handlePanelDropFromLibrary}
        >
          <TopicLessonPanel
            topic={selectedTopic}
            lessons={topicLessons}
            isLoading={!!selectedTopic && lessonsLoading}
            onSaveOrder={handleSaveOrder}
            onDragStart={handleReorderDragStart}
            onDragOver={handleReorderDragOver}
            onDrop={handleReorderDrop}
            onDragEnd={handleReorderDragEnd}
            dragOverIndex={dragOverIndex}
          />
        </div>

        <div className="h-56 shrink-0 border-t border-gray-200 lg:h-auto lg:border-t-0">
          <LessonLibrary
            lessons={visibleLibrary}
            search={lessonSearch}
            isLoading={isLibraryLoading}
            disabled={!selectedTopic}
            currentPage={lessonPage}
            totalPages={libraryTotalPages}
            onSearchChange={setLessonSearch}
            onAddLesson={handleAddLesson}
            onAssign={handleAssign}
            onDragStart={handleLibraryDragStart}
            onPageChange={setLessonPage}
          />
        </div>
      </div>
    </div>
  );
};

export default TopicListPage;
