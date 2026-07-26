import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  DROP_ZONE_ID,
  LIBRARY_DROP_ZONE_ID,
  type LessonTypeFilter,
} from '../constants/lessonUi';
import { lessonService, type LessonResponse } from '../services/lessonService';
import { topicService, type TopicResponse } from '../services/topicService';
import { getErrorMessage } from '../utils/errorMessage';
import { useDebouncedValue } from './useDebouncedValue';

const TOPIC_PAGE_SIZE = 20;
const LIBRARY_PAGE_SIZE = 10;

export type MobileTab = 'topics' | 'lessons' | 'library';

const topicKeys = {
  all: ['topics'] as const,
  list: (page: number, name: string) => [...topicKeys.all, 'list', page, name] as const,
};

const lessonKeys = {
  all: ['lessons'] as const,
  byTopic: (topicId: string) => ['topic-lessons-manage', topicId] as const,
  library: (page: number, name: string) => [...lessonKeys.all, 'library', page, name] as const,
};

const orderKey = (lessons: LessonResponse[]) => lessons.map((l) => l.id).join(',');

const withOrder = (lessons: LessonResponse[]) =>
  lessons.map((lesson, index) => ({ ...lesson, order: index + 1 }));

export function useTopicLessonManage() {
  const queryClient = useQueryClient();

  const [mobileTab, setMobileTab] = useState<MobileTab>('topics');
  const [selectedTopic, setSelectedTopic] = useState<TopicResponse | null>(null);

  const [topicSearchInput, setTopicSearchInput] = useState('');
  const [topicPage, setTopicPage] = useState(1);
  const topicSearch = useDebouncedValue(topicSearchInput.trim());

  const [librarySearchInput, setLibrarySearchInput] = useState('');
  const [libraryPage, setLibraryPage] = useState(1);
  const [typeFilter, setTypeFilter] = useState<LessonTypeFilter>('ALL');
  const librarySearch = useDebouncedValue(librarySearchInput.trim());

  const [localLessons, setLocalLessons] = useState<LessonResponse[]>([]);
  const [savedOrderKey, setSavedOrderKey] = useState('');
  const [activeDragLesson, setActiveDragLesson] = useState<LessonResponse | null>(null);
  const [isOverDropZone, setIsOverDropZone] = useState(false);
  const [isOverLibraryDropZone, setIsOverLibraryDropZone] = useState(false);
  const [isLessonModalOpen, setIsLessonModalOpen] = useState(false);

  useEffect(() => {
    setTopicPage(1);
  }, [topicSearch]);

  useEffect(() => {
    setLibraryPage(1);
  }, [librarySearch, typeFilter, selectedTopic?.id]);

  const topicsQuery = useQuery({
    queryKey: topicKeys.list(topicPage, topicSearch),
    queryFn: () => topicService.getTopics(topicPage - 1, TOPIC_PAGE_SIZE, topicSearch),
  });

  const topicLessonsQuery = useQuery({
    queryKey: lessonKeys.byTopic(selectedTopic?.id ?? ''),
    queryFn: () => lessonService.getLessonsByTopic(selectedTopic!.id),
    enabled: !!selectedTopic?.id,
  });

  const libraryQuery = useQuery({
    queryKey: lessonKeys.library(libraryPage, librarySearch),
    queryFn: () => lessonService.getLessons(libraryPage - 1, LIBRARY_PAGE_SIZE, librarySearch),
    enabled: !!selectedTopic?.id,
  });

  useEffect(() => {
    if (!selectedTopic) {
      setLocalLessons([]);
      setSavedOrderKey('');
      return;
    }
    if (!topicLessonsQuery.data) return;

    const sorted = [...topicLessonsQuery.data].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    setLocalLessons(sorted);
    setSavedOrderKey(orderKey(sorted));
  }, [selectedTopic, topicLessonsQuery.data]);

  const topics = topicsQuery.data?.data ?? [];
  const topicLessonIds = useMemo(() => new Set(localLessons.map((l) => l.id)), [localLessons]);

  const libraryLessons = useMemo(() => {
    const raw = libraryQuery.data?.data ?? [];
    return raw.filter((l) => {
      if (topicLessonIds.has(l.id)) return false;
      if (typeFilter !== 'ALL' && l.type !== typeFilter) return false;
      return true;
    });
  }, [libraryQuery.data, topicLessonIds, typeFilter]);

  const hasOrderChanged =
    !!selectedTopic && localLessons.length > 0 && orderKey(localLessons) !== savedOrderKey;

  const invalidateTopicData = useCallback(
    async (topicId: string) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: lessonKeys.byTopic(topicId) }),
        queryClient.invalidateQueries({ queryKey: lessonKeys.all }),
        queryClient.invalidateQueries({ queryKey: topicKeys.all }),
      ]);
    },
    [queryClient],
  );

  const assignMutation = useMutation({
    mutationFn: ({ topicId, lessonId }: { topicId: string; lessonId: string }) =>
      lessonService.assignLessonToTopic(topicId, lessonId),
    onSuccess: async (_data, vars) => {
      toast.success('Lesson added to topic');
      await invalidateTopicData(vars.topicId);
    },
    onError: (err) => toast.error(getErrorMessage(err, 'Failed to add lesson')),
  });

  const saveOrderMutation = useMutation({
    mutationFn: ({ topicId, lessonIds }: { topicId: string; lessonIds: string[] }) =>
      lessonService.saveTopicLessonOrder(topicId, lessonIds),
    onSuccess: async (_data, vars) => {
      toast.success('Lesson order saved');
      setSavedOrderKey(vars.lessonIds.join(','));
      await invalidateTopicData(vars.topicId);
    },
    onError: (err) => toast.error(getErrorMessage(err, 'Failed to save order')),
  });

  const createTopicMutation = useMutation({
    mutationFn: (name: string) => topicService.createTopic({ name, status: 'DRAFT' }),
    onSuccess: async () => {
      toast.success('Topic created');
      await queryClient.invalidateQueries({ queryKey: topicKeys.all });
    },
    onError: (err) => toast.error(getErrorMessage(err, 'Failed to create topic')),
  });

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  const selectTopic = useCallback((topic: TopicResponse) => {
    setSelectedTopic(topic);
    setMobileTab('lessons');
  }, []);

  const createTopic = () => {
    const name = window.prompt('Topic name')?.trim();
    if (name) createTopicMutation.mutate(name);
  };

  const openCreateLessonModal = () => setIsLessonModalOpen(true);
  const closeLessonModal = () => setIsLessonModalOpen(false);

  const handleLessonCreated = async () => {
    setLibraryPage(1);
    await queryClient.invalidateQueries({ queryKey: lessonKeys.all });
  };

  const addLessonLocally = (lesson: LessonResponse, topicId: string, index?: number) => {
    setLocalLessons((prev) => {
      const next = [...prev];
      const at = index ?? next.length;
      next.splice(at, 0, { ...lesson, topicId, order: at + 1 });
      return withOrder(next);
    });
  };

  const removeLessonLocally = (lessonId: string) => {
    setLocalLessons((prev) => withOrder(prev.filter((l) => l.id !== lessonId)));
  };

  const restoreLessons = (lessons: LessonResponse[]) => {
    setLocalLessons(withOrder(lessons));
  };

  const assignLesson = async (lesson: LessonResponse) => {
    if (!selectedTopic) {
      toast.error('Select a topic first');
      return;
    }
    if (topicLessonIds.has(lesson.id)) {
      toast.info('Lesson already in this topic');
      return;
    }

    addLessonLocally(lesson, selectedTopic.id);
    try {
      await assignMutation.mutateAsync({ topicId: selectedTopic.id, lessonId: lesson.id });
    } catch {
      removeLessonLocally(lesson.id);
    }
  };

  const removeLessonFromTopic = async (lesson: LessonResponse) => {
    if (!selectedTopic) return;

    const previous = localLessons;
    const nextLessons = withOrder(previous.filter((l) => l.id !== lesson.id));
    setLocalLessons(nextLessons);
    setSavedOrderKey(orderKey(nextLessons));

    try {
      await lessonService.removeLessonFromTopic(selectedTopic.id, lesson.id);
      if (nextLessons.length > 0) {
        await lessonService.saveTopicLessonOrder(
          selectedTopic.id,
          nextLessons.map((l) => l.id),
        );
      }
      toast.success('Lesson removed from topic');
      await invalidateTopicData(selectedTopic.id);
    } catch (err) {
      restoreLessons(previous);
      setSavedOrderKey(orderKey(previous));
      toast.error(getErrorMessage(err, 'Failed to remove lesson'));
    }
  };

  const saveOrder = () => {
    if (!selectedTopic || !hasOrderChanged) return;
    saveOrderMutation.mutate({
      topicId: selectedTopic.id,
      lessonIds: localLessons.map((l) => l.id),
    });
  };

  const handleTypeFilterChange = (value: LessonTypeFilter) => {
    setTypeFilter(value);
    setLibraryPage(1);
  };

  const isOverTopicArea = (overId: string | number | undefined) => {
    if (overId == null) return false;
    const id = String(overId);
    return id === DROP_ZONE_ID || localLessons.some((l) => l.id === id);
  };

  const isOverLibraryArea = (overId: string | number | undefined) => {
    if (overId == null) return false;
    const id = String(overId);
    return id === LIBRARY_DROP_ZONE_ID || id.startsWith('library-');
  };

  const onDragStart = (event: DragStartEvent) => {
    setActiveDragLesson((event.active.data.current?.lesson as LessonResponse | undefined) ?? null);
  };

  const onDragOver = (event: DragOverEvent) => {
    const overId = event.over?.id;
    const source = event.active.data.current?.source as string | undefined;
    setIsOverDropZone(source === 'library' && isOverTopicArea(overId));
    setIsOverLibraryDropZone(source === 'topic' && isOverLibraryArea(overId));
  };

  const onDragCancel = () => {
    setActiveDragLesson(null);
    setIsOverDropZone(false);
    setIsOverLibraryDropZone(false);
  };

  const onDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    onDragCancel();
    if (!selectedTopic) return;

    const source = active.data.current?.source as string | undefined;
    const dragged = active.data.current?.lesson as LessonResponse | undefined;
    const isTopicLesson =
      source === 'topic' || localLessons.some((l) => l.id === active.id);

    // Drag topic lesson back to library → remove from topic + renumber
    if (isTopicLesson && dragged) {
      if (!over || isOverLibraryArea(over.id) || !isOverTopicArea(over.id)) {
        await removeLessonFromTopic(dragged);
        return;
      }

      const oldIndex = localLessons.findIndex((l) => l.id === active.id);
      const newIndex = localLessons.findIndex((l) => l.id === over.id);
      if (oldIndex < 0 || newIndex < 0 || oldIndex === newIndex) return;
      setLocalLessons((prev) => withOrder(arrayMove(prev, oldIndex, newIndex)));
      return;
    }

    if (source === 'library' && dragged) {
      if (!over || !isOverTopicArea(over.id)) return;
      if (topicLessonIds.has(dragged.id)) {
        toast.info('Lesson already in this topic');
        return;
      }

      const overId = String(over.id);
      const insertIndex =
        overId === DROP_ZONE_ID
          ? localLessons.length
          : Math.max(0, localLessons.findIndex((l) => l.id === overId));

      addLessonLocally(dragged, selectedTopic.id, insertIndex);
      try {
        await assignMutation.mutateAsync({ topicId: selectedTopic.id, lessonId: dragged.id });
      } catch {
        removeLessonLocally(dragged.id);
      }
    }
  };

  const errorMessage =
    getErrorMessage(topicsQuery.error, '') ||
    getErrorMessage(topicLessonsQuery.error, '') ||
    getErrorMessage(libraryQuery.error, '') ||
    null;

  return {
    mobileTab,
    setMobileTab,
    selectedTopic,
    topics,
    localLessons,
    libraryLessons,
    topicSearchInput,
    setTopicSearchInput,
    topicPage,
    setTopicPage,
    topicTotalPages: topicsQuery.data?.totalPages ?? 0,
    topicsLoading: topicsQuery.isLoading,
    librarySearchInput,
    setLibrarySearchInput,
    libraryPage,
    setLibraryPage,
    libraryTotalPages: libraryQuery.data?.totalPages ?? 0,
    libraryLoading: !!selectedTopic && libraryQuery.isLoading,
    typeFilter,
    handleTypeFilterChange,
    topicLessonsLoading: !!selectedTopic && topicLessonsQuery.isLoading,
    hasOrderChanged,
    isSaving: saveOrderMutation.isPending,
    activeDragLesson,
    isOverDropZone,
    isOverLibraryDropZone,
    errorMessage,
    sensors,
    collisionDetection: closestCenter,
    selectTopic,
    createTopic,
    isLessonModalOpen,
    openCreateLessonModal,
    closeLessonModal,
    handleLessonCreated,
    assignLesson,
    saveOrder,
    onDragStart,
    onDragOver,
    onDragEnd,
    onDragCancel,
  };
}
