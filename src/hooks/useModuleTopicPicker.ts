import { useEffect, useMemo, useRef, useState } from 'react';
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
  MODULE_TOPIC_DROP_ZONE_ID,
  TOPIC_LIBRARY_DROP_ZONE_ID,
} from '../constants/moduleTopicUi';
import { useAuth } from '../services/authService';
import { moduleTopicService } from '../services/moduleTopicService';
import { topicService, type TopicRequest, type TopicResponse } from '../services/topicService';
import { getErrorMessage } from '../utils/errorMessage';
import { useDebouncedValue } from './useDebouncedValue';

const LIBRARY_PAGE_SIZE = 10;

const libraryKeys = {
  all: ['topics', 'module-picker'] as const,
  list: (page: number, name: string) => [...libraryKeys.all, page, name] as const,
};

export function useModuleTopicPicker(isOpen: boolean, moduleId: string | undefined) {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const [moduleTopics, setModuleTopics] = useState<TopicResponse[]>([]);
  const [librarySearchInput, setLibrarySearchInput] = useState('');
  const [libraryPage, setLibraryPage] = useState(1);
  const librarySearch = useDebouncedValue(librarySearchInput.trim());

  const [activeDragTopic, setActiveDragTopic] = useState<TopicResponse | null>(null);
  const [isOverModuleZone, setIsOverModuleZone] = useState(false);
  const [isOverLibraryZone, setIsOverLibraryZone] = useState(false);

  const initialTopicIdsRef = useRef<Set<string>>(new Set());
  const initialOrderRef = useRef<string[]>([]);

  // Reset khi modal đóng
  useEffect(() => {
    if (!isOpen) {
      setModuleTopics([]);
      setLibrarySearchInput('');
      setLibraryPage(1);
      initialTopicIdsRef.current = new Set();
      initialOrderRef.current = [];
    }
  }, [isOpen]);

  useEffect(() => {
    setLibraryPage(1);
  }, [librarySearch]);

  // Fetch module topics từ BE
  const moduleTopicsQuery = useQuery({
    queryKey: ['module-topics', moduleId],
    queryFn: () => moduleTopicService.getModuleTopics(moduleId!),
    enabled: isOpen && !!moduleId,
  });

  // Sync BE data → local state, lưu snapshot ban đầu
  useEffect(() => {
    if (moduleTopicsQuery.data) {
      const sorted = moduleTopicsQuery.data
        .filter((mt) => !mt.deleted)
        .sort((a, b) => a.topicOrder - b.topicOrder);

      const mapped: TopicResponse[] = sorted.map((mt) => ({
        id: mt.topicId,
        topicName: mt.topicName ?? '',
        description: '',
        createdBy: mt.createdBy,
        lessonCount: 0,
        totalDurationMinutes: 0,
      }));

      setModuleTopics(mapped);
      initialTopicIdsRef.current = new Set(mapped.map((t) => t.id));
      initialOrderRef.current = mapped.map((t) => t.id);
    }
  }, [moduleTopicsQuery.data]);

  // Tính xem có thay đổi gì so với ban đầu không
  const hasChanges = useMemo(() => {
    const currentIds = moduleTopics.map((t) => t.id);
    const originalIds = initialTopicIdsRef.current;

    if (currentIds.length !== originalIds.size) return true;

    for (const id of currentIds) {
      if (!originalIds.has(id)) return true;
    }

    // So sánh thứ tự
    const origOrder = initialOrderRef.current;
    if (origOrder.length !== currentIds.length) return true;
    for (let i = 0; i < currentIds.length; i++) {
      if (currentIds[i] !== origOrder[i]) return true;
    }

    return false;
  }, [moduleTopics]);

  const libraryQuery = useQuery({
    queryKey: libraryKeys.list(libraryPage, librarySearch),
    queryFn: () => topicService.getTopics(libraryPage - 1, LIBRARY_PAGE_SIZE, librarySearch),
    enabled: isOpen,
  });

  const moduleTopicIds = useMemo(() => new Set(moduleTopics.map((t) => t.id)), [moduleTopics]);

  const libraryTopics = useMemo(
    () => (libraryQuery.data?.data ?? []).filter((t) => !moduleTopicIds.has(t.id)),
    [libraryQuery.data, moduleTopicIds],
  );

  // ── Save mutation (batch) ─────────────────────────────

  const saveMutation = useMutation({
    mutationFn: async (currentTopics: TopicResponse[]) => {
      if (!moduleId) return;

      const currentIds = currentTopics.map((t) => t.id);
      const originalIds = initialTopicIdsRef.current;

      // Topics cần xóa: có trong gốc nhưng không còn trong danh sách hiện tại
      const removedIds = [...originalIds].filter((id) => !currentIds.includes(id));

      // Topics cần thêm: có trong danh sách hiện tại nhưng không có trong gốc
      const addedIds = currentIds.filter((id) => !originalIds.has(id));

      // Thực hiện các thao tác song song: xóa + thêm
      const ops: Promise<unknown>[] = [
        ...removedIds.map((topicId) => moduleTopicService.removeTopicFromModule(moduleId, topicId)),
        ...addedIds.map((topicId) =>
          moduleTopicService.addTopicToModule({ moduleId: moduleId, topicId }),
        ),
      ];

      if (ops.length > 0) {
        await Promise.all(ops);
      }

      // Luôn gọi reorder để đảm bảo thứ tự đúng (kể cả khi chỉ kéo thả)
      await moduleTopicService.reorderTopics(moduleId, {
        topicIds: currentIds,
        updatedBy: user?.id ?? '',
      });
    },
    onSuccess: () => {
      toast.success('Đã lưu thay đổi');
      queryClient.invalidateQueries({ queryKey: ['module-topics', moduleId] });
      // Reset snapshot về state hiện tại
      initialTopicIdsRef.current = new Set(moduleTopics.map((t) => t.id));
      initialOrderRef.current = moduleTopics.map((t) => t.id);
    },
    onError: (err) => toast.error(getErrorMessage(err, 'Không thể lưu thay đổi')),
  });

  // ── Topic Form Modal state ────────────────────────────

  const [isTopicModalOpen, setIsTopicModalOpen] = useState(false);

  const openCreateTopicModal = () => {
    setIsTopicModalOpen(true);
  };

  const closeTopicModal = () => {
    setIsTopicModalOpen(false);
  };

  const submitTopicForm = async (payload: TopicRequest) => {
    try {
      await topicService.createTopic(payload);
      await queryClient.invalidateQueries({ queryKey: libraryKeys.all });
      return { success: true as const };
    } catch (err: unknown) {
      const message = getErrorMessage(err, 'Failed to create topic');
      return { success: false as const, message };
    }
  };

  // ── Actions (chỉ local, không gọi API) ─────────────────

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  const addTopic = (topic: TopicResponse, index?: number) => {
    if (moduleTopicIds.has(topic.id)) {
      toast.info('Topic đã có trong module');
      return;
    }
    setModuleTopics((prev) => {
      const next = [...prev];
      next.splice(index ?? next.length, 0, topic);
      return next;
    });
  };

  const removeTopic = (topicId: string) => {
    setModuleTopics((prev) => prev.filter((t) => t.id !== topicId));
  };

  const saveChanges = () => {
    saveMutation.mutate(moduleTopics);
  };

  // ── Drag & drop ────────────────────────────────────────

  const isOverModuleArea = (overId: string | number | undefined) => {
    if (overId == null) return false;
    const id = String(overId);
    return id === MODULE_TOPIC_DROP_ZONE_ID || moduleTopics.some((t) => t.id === id);
  };

  const isOverLibraryArea = (overId: string | number | undefined) => {
    if (overId == null) return false;
    const id = String(overId);
    return id === TOPIC_LIBRARY_DROP_ZONE_ID || id.startsWith('library-');
  };

  const onDragStart = (event: DragStartEvent) => {
    setActiveDragTopic((event.active.data.current?.topic as TopicResponse | undefined) ?? null);
  };

  const onDragOver = (event: DragOverEvent) => {
    const overId = event.over?.id;
    const source = event.active.data.current?.source as string | undefined;
    setIsOverModuleZone(source === 'library' && isOverModuleArea(overId));
    setIsOverLibraryZone(source === 'module' && isOverLibraryArea(overId));
  };

  const resetDragState = () => {
    setActiveDragTopic(null);
    setIsOverModuleZone(false);
    setIsOverLibraryZone(false);
  };

  const onDragCancel = () => resetDragState();

  const onDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    resetDragState();

    const source = active.data.current?.source as string | undefined;
    const dragged = active.data.current?.topic as TopicResponse | undefined;
    const isModuleTopic = source === 'module' || moduleTopics.some((t) => t.id === active.id);

    if (isModuleTopic && dragged) {
      if (!over || isOverLibraryArea(over.id) || !isOverModuleArea(over.id)) {
        // Remove khỏi module (local)
        setModuleTopics((prev) => prev.filter((t) => t.id !== dragged.id));
        return;
      }

      const oldIndex = moduleTopics.findIndex((t) => t.id === active.id);
      const newIndex = moduleTopics.findIndex((t) => t.id === over.id);
      if (oldIndex < 0 || newIndex < 0 || oldIndex === newIndex) return;

      setModuleTopics((prev) => arrayMove(prev, oldIndex, newIndex));
      return;
    }

    if (source === 'library' && dragged) {
      if (!over || !isOverModuleArea(over.id)) return;

      const overId = String(over.id);
      const insertIndex =
        overId === MODULE_TOPIC_DROP_ZONE_ID
          ? moduleTopics.length
          : Math.max(0, moduleTopics.findIndex((t) => t.id === overId));

      // Add vào module (local)
      setModuleTopics((prev) => {
        if (prev.some((t) => t.id === dragged.id)) return prev;
        const next = [...prev];
        next.splice(insertIndex, 0, dragged);
        return next;
      });
    }
  };

  return {
    moduleTopics,
    libraryTopics,
    librarySearchInput,
    setLibrarySearchInput,
    libraryPage,
    setLibraryPage,
    libraryTotalPages: libraryQuery.data?.totalPages ?? 0,
    libraryLoading: libraryQuery.isLoading,
    moduleTopicsLoading: moduleTopicsQuery.isLoading,
    isSaving: saveMutation.isPending,
    isTopicModalOpen,
    hasChanges,
    activeDragTopic,
    isOverModuleZone,
    isOverLibraryZone,
    sensors,
    collisionDetection: closestCenter,
    addTopic,
    removeTopic,
    openCreateTopicModal,
    closeTopicModal,
    submitTopicForm,
    saveChanges,
    onDragStart,
    onDragOver,
    onDragEnd,
    onDragCancel,
  };
}
