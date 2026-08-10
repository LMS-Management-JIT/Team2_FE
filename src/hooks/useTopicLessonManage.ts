import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
import { topicService, type TopicRequest, type TopicResponse } from '../services/topicService';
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
  const savedLessonIdsRef = useRef<string[]>([]);
  const [activeDragLesson, setActiveDragLesson] = useState<LessonResponse | null>(null);
  const [isOverDropZone, setIsOverDropZone] = useState(false);
  const [isOverLibraryDropZone, setIsOverLibraryDropZone] = useState(false);
  const [isLessonModalOpen, setIsLessonModalOpen] = useState(false);
  const [editingLessonId, setEditingLessonId] = useState<string | null>(null);
  const [lessonPendingDelete, setLessonPendingDelete] = useState<LessonResponse | null>(null);

  const [isTopicModalOpen, setIsTopicModalOpen] = useState(false);
  const [editingTopic, setEditingTopic] = useState<TopicResponse | null>(null);
  const [topicPendingDelete, setTopicPendingDelete] = useState<TopicResponse | null>(null);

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
      savedLessonIdsRef.current = [];
      return;
    }
    if (!topicLessonsQuery.data) return;

    const sorted = [...topicLessonsQuery.data].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    setLocalLessons(sorted);
    setSavedOrderKey(orderKey(sorted));
    savedLessonIdsRef.current = sorted.map((l) => l.id);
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
    !!selectedTopic && orderKey(localLessons) !== savedOrderKey;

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

  const saveOrderMutation = useMutation({
    mutationFn: async ({ topicId, lessonIds }: { topicId: string; lessonIds: string[] }) => {
      const currentIds = lessonIds;
      const previousIds = savedLessonIdsRef.current;

      const addedIds = currentIds.filter((id) => !previousIds.includes(id));
      const removedIds = previousIds.filter((id) => !currentIds.includes(id));

      await Promise.all([
        ...addedIds.map((id) => lessonService.assignLessonToTopic(topicId, id)),
        ...removedIds.map((id) => lessonService.removeLessonFromTopic(topicId, id)),
        lessonService.saveTopicLessonOrder(topicId, currentIds),
      ]);
    },
    onSuccess: async (_data, vars) => {
      toast.success('Đã lưu thay đổi bài học');
      setSavedOrderKey(vars.lessonIds.join(','));
      savedLessonIdsRef.current = vars.lessonIds;
      await invalidateTopicData(vars.topicId);
      await queryClient.refetchQueries({ queryKey: lessonKeys.byTopic(vars.topicId) });
      await queryClient.refetchQueries({ queryKey: lessonKeys.library(libraryPage, librarySearch) });
    },
    onError: (err) => toast.error(getErrorMessage(err, 'Không thể lưu thay đổi')),
  });

  const deleteTopicMutation = useMutation({
    mutationFn: (id: string) => topicService.deleteTopic(id),
    onSuccess: async (_data, id) => {
      toast.success('Đã xóa chủ đề');
      setTopicPendingDelete(null);
      if (selectedTopic?.id === id) setSelectedTopic(null);
      await queryClient.invalidateQueries({ queryKey: topicKeys.all });
    },
    onError: (err) => toast.error(getErrorMessage(err, 'Không thể xóa chủ đề')),
  });

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  const selectTopic = useCallback((topic: TopicResponse) => {
    setSelectedTopic(topic);
    setMobileTab('lessons');
  }, []);

  const openCreateTopicModal = () => {
    setEditingTopic(null);
    setIsTopicModalOpen(true);
  };

  const openEditTopicModal = (topic: TopicResponse) => {
    setEditingTopic(topic);
    setIsTopicModalOpen(true);
  };

  const closeTopicModal = () => {
    setIsTopicModalOpen(false);
    setEditingTopic(null);
  };

  const submitTopicForm = async (payload: TopicRequest) => {
    try {
      if (editingTopic) {
        await topicService.updateTopic(editingTopic.id, payload);
        if (selectedTopic?.id === editingTopic.id) {
          setSelectedTopic((prev) => (prev ? { ...prev, ...payload } : prev));
        }
      } else {
        await topicService.createTopic(payload);
      }
      await queryClient.invalidateQueries({ queryKey: topicKeys.all });
      return { success: true as const };
    } catch (err: unknown) {
      const message = getErrorMessage(
        err,
        editingTopic ? 'Failed to update topic' : 'Failed to create topic',
      );
      return { success: false as const, message };
    }
  };

  const requestDeleteTopic = (topic: TopicResponse) => setTopicPendingDelete(topic);

  const cancelDeleteTopic = () => {
    if (deleteTopicMutation.isPending) return;
    setTopicPendingDelete(null);
  };

  const confirmDeleteTopic = () => {
    if (!topicPendingDelete) return;
    deleteTopicMutation.mutate(topicPendingDelete.id);
  };

  const openCreateLessonModal = () => {
    setEditingLessonId(null);
    setIsLessonModalOpen(true);
  };

  const openEditLessonModal = (lesson: LessonResponse) => {
    setEditingLessonId(lesson.id);
    setIsLessonModalOpen(true);
  };

  const closeLessonModal = () => {
    setIsLessonModalOpen(false);
    setEditingLessonId(null);
  };

  const handleLessonSaved = async (lesson?: LessonResponse) => {
    if (!editingLessonId) setLibraryPage(1);
    if (editingLessonId && lesson) {
      // keep the topic panel in sync when an assigned lesson is renamed/retyped
      setLocalLessons((prev) =>
        prev.map((l) =>
          l.id === editingLessonId ? { ...l, ...lesson, topicId: l.topicId, order: l.order } : l,
        ),
      );
    }
    if (selectedTopic) await invalidateTopicData(selectedTopic.id);
    else await queryClient.invalidateQueries({ queryKey: lessonKeys.all });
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

  const deleteLessonMutation = useMutation({
    mutationFn: (lessonId: string) => lessonService.deleteLesson(lessonId),
    onSuccess: async (_data, lessonId) => {
      toast.success('Đã xóa bài học');
      setLessonPendingDelete(null);
      removeLessonLocally(lessonId);
      if (selectedTopic) await invalidateTopicData(selectedTopic.id);
      else await queryClient.invalidateQueries({ queryKey: lessonKeys.all });
    },
    onError: (err) => toast.error(getErrorMessage(err, 'Không thể xóa bài học')),
  });

  const requestDeleteLesson = (lesson: LessonResponse) => setLessonPendingDelete(lesson);

  const cancelDeleteLesson = () => {
    if (deleteLessonMutation.isPending) return;
    setLessonPendingDelete(null);
  };

  const confirmDeleteLesson = () => {
    if (!lessonPendingDelete) return;
    deleteLessonMutation.mutate(lessonPendingDelete.id);
  };

  const assignLesson = async (lesson: LessonResponse) => {
    if (!selectedTopic) {
      toast.error('Chọn chủ đề trước');
      return;
    }
    if (topicLessonIds.has(lesson.id)) {
      toast.info('Bài học đã có trong chủ đề này');
      return;
    }

    addLessonLocally(lesson, selectedTopic.id);
  };

  const removeLessonFromTopic = async (lesson: LessonResponse) => {
    if (!selectedTopic) return;

    const previous = localLessons;
    const nextLessons = withOrder(previous.filter((l) => l.id !== lesson.id));
    setLocalLessons(nextLessons);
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
      toast.info('Bài học đã có trong chủ đề này');
        return;
      }

      const overId = String(over.id);
      const insertIndex =
        overId === DROP_ZONE_ID
          ? localLessons.length
          : Math.max(0, localLessons.findIndex((l) => l.id === overId));

      addLessonLocally(dragged, selectedTopic.id, insertIndex);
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
    isTopicModalOpen,
    editingTopic,
    openCreateTopicModal,
    openEditTopicModal,
    closeTopicModal,
    submitTopicForm,
    topicPendingDelete,
    isDeletingTopic: deleteTopicMutation.isPending,
    requestDeleteTopic,
    cancelDeleteTopic,
    confirmDeleteTopic,
    isLessonModalOpen,
    editingLessonId,
    openCreateLessonModal,
    openEditLessonModal,
    closeLessonModal,
    handleLessonSaved,
    lessonPendingDelete,
    isDeletingLesson: deleteLessonMutation.isPending,
    requestDeleteLesson,
    cancelDeleteLesson,
    confirmDeleteLesson,
    assignLesson,
    saveOrder,
    onDragStart,
    onDragOver,
    onDragEnd,
    onDragCancel,
  };
}
