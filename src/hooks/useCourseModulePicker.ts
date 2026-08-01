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
  COURSE_MODULE_DROP_ZONE_ID,
  MODULE_LIBRARY_DROP_ZONE_ID,
} from '../constants/courseModuleUi';
import { courseService } from '../services/courseService';
import { moduleService, type ModuleResponse } from '../services/moduleService';
import { getErrorMessage } from '../utils/errorMessage';
import { useDebouncedValue } from './useDebouncedValue';

const LIBRARY_PAGE_SIZE = 10;

const libraryKeys = {
  all: ['modules', 'course-picker'] as const,
  list: (page: number, name: string) => [...libraryKeys.all, page, name] as const,
};

export function useCourseModulePicker(isOpen: boolean, courseId: string | undefined) {
  const queryClient = useQueryClient();

  const [courseModules, setCourseModules] = useState<ModuleResponse[]>([]);
  const [librarySearchInput, setLibrarySearchInput] = useState('');
  const [libraryPage, setLibraryPage] = useState(1);
  const librarySearch = useDebouncedValue(librarySearchInput.trim());

  const [activeDragModule, setActiveDragModule] = useState<ModuleResponse | null>(null);
  const [isOverCourseZone, setIsOverCourseZone] = useState(false);
  const [isOverLibraryZone, setIsOverLibraryZone] = useState(false);

  const initialModuleIdsRef = useRef<Set<string>>(new Set());
  const initialOrderRef = useRef<string[]>([]);

  // Reset khi modal đóng
  useEffect(() => {
    if (!isOpen) {
      setCourseModules([]);
      setLibrarySearchInput('');
      setLibraryPage(1);
      initialModuleIdsRef.current = new Set();
      initialOrderRef.current = [];
    }
  }, [isOpen]);

  useEffect(() => {
    setLibraryPage(1);
  }, [librarySearch]);

  // Fetch modules của course từ BE
  const courseModulesQuery = useQuery({
    queryKey: ['course-modules', courseId],
    queryFn: () => courseService.getModuleMappings(courseId!),
    enabled: isOpen && !!courseId,
  });

  // Sync BE data → local state, lưu snapshot ban đầu
  useEffect(() => {
    if (courseModulesQuery.data) {
      const sorted = courseModulesQuery.data
        .filter((m) => !m.deleted)
        .sort((a, b) => a.sortOrder - b.sortOrder);

      const mapped: ModuleResponse[] = sorted.map((m) => ({
        id: m.moduleId,
        code: m.moduleCode ?? '',
        name: m.moduleName ?? '',
        description: '',
      }));

      setCourseModules(mapped);
      initialModuleIdsRef.current = new Set(mapped.map((mod) => mod.id));
      initialOrderRef.current = mapped.map((mod) => mod.id);
    }
  }, [courseModulesQuery.data]);

  // Tính xem có thay đổi gì so với ban đầu không
  const hasChanges = useMemo(() => {
    const currentIds = courseModules.map((m) => m.id);
    const originalIds = initialModuleIdsRef.current;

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
  }, [courseModules]);

  const libraryQuery = useQuery({
    queryKey: libraryKeys.list(libraryPage, librarySearch),
    queryFn: () => moduleService.getModules(libraryPage - 1, LIBRARY_PAGE_SIZE, librarySearch),
    enabled: isOpen,
  });

  const courseModuleIds = useMemo(() => new Set(courseModules.map((m) => m.id)), [courseModules]);

  const libraryModules = useMemo(
    () => (libraryQuery.data?.data ?? []).filter((m) => !courseModuleIds.has(m.id)),
    [libraryQuery.data, courseModuleIds],
  );

  // ── Save mutation (batch) ─────────────────────────────

  const saveMutation = useMutation({
    mutationFn: async (currentModules: ModuleResponse[]) => {
      if (!courseId) return;

      const currentIds = currentModules.map((m) => m.id);
      const originalIds = initialModuleIdsRef.current;

      // Modules cần xóa: có trong gốc nhưng không còn trong danh sách hiện tại
      const removedIds = [...originalIds].filter((id) => !currentIds.includes(id));

      // Modules cần thêm: có trong danh sách hiện tại nhưng không có trong gốc
      const addedIds = currentIds.filter((id) => !originalIds.has(id));

      // Thực hiện các thao tác song song: xóa + thêm
      const ops: Promise<unknown>[] = [
        ...removedIds.map((moduleId) => courseService.removeModuleFromCourse(courseId, moduleId)),
        ...addedIds.map((moduleId) => courseService.addModuleToCourse(courseId, moduleId)),
      ];

      if (ops.length > 0) {
        await Promise.all(ops);
      }

      // Luôn gọi reorder để đảm bảo thứ tự đúng (kể cả khi chỉ kéo thả)
      await courseService.reorderModules(courseId, {
        moduleIds: currentIds,
      });
    },
    onSuccess: () => {
      toast.success('Đã lưu thay đổi');
      queryClient.invalidateQueries({ queryKey: ['course-modules', courseId] });
      // Reset snapshot về state hiện tại
      initialModuleIdsRef.current = new Set(courseModules.map((m) => m.id));
      initialOrderRef.current = courseModules.map((m) => m.id);
    },
    onError: (err) => toast.error(getErrorMessage(err, 'Không thể lưu thay đổi')),
  });

  // ── Actions (chỉ local, không gọi API) ─────────────────

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  const addModule = (module: ModuleResponse, index?: number) => {
    if (courseModuleIds.has(module.id)) {
      toast.info('Module đã có trong khóa học');
      return;
    }
    setCourseModules((prev) => {
      const next = [...prev];
      next.splice(index ?? next.length, 0, module);
      return next;
    });
  };

  const removeModule = (moduleId: string) => {
    setCourseModules((prev) => prev.filter((m) => m.id !== moduleId));
  };

  const saveChanges = () => {
    saveMutation.mutate(courseModules);
  };

  // ── Drag & drop ────────────────────────────────────────

  const isOverCourseArea = (overId: string | number | undefined) => {
    if (overId == null) return false;
    const id = String(overId);
    return id === COURSE_MODULE_DROP_ZONE_ID || courseModules.some((m) => m.id === id);
  };

  const isOverLibraryArea = (overId: string | number | undefined) => {
    if (overId == null) return false;
    const id = String(overId);
    return id === MODULE_LIBRARY_DROP_ZONE_ID || id.startsWith('library-');
  };

  const onDragStart = (event: DragStartEvent) => {
    setActiveDragModule((event.active.data.current?.module as ModuleResponse | undefined) ?? null);
  };

  const onDragOver = (event: DragOverEvent) => {
    const overId = event.over?.id;
    const source = event.active.data.current?.source as string | undefined;
    setIsOverCourseZone(source === 'library' && isOverCourseArea(overId));
    setIsOverLibraryZone(source === 'course' && isOverLibraryArea(overId));
  };

  const resetDragState = () => {
    setActiveDragModule(null);
    setIsOverCourseZone(false);
    setIsOverLibraryZone(false);
  };

  const onDragCancel = () => resetDragState();

  const onDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    resetDragState();

    const source = active.data.current?.source as string | undefined;
    const dragged = active.data.current?.module as ModuleResponse | undefined;
    const isCourseModule = source === 'course' || courseModules.some((m) => m.id === active.id);

    if (isCourseModule && dragged) {
      if (!over || isOverLibraryArea(over.id) || !isOverCourseArea(over.id)) {
        // Remove khỏi course (local)
        setCourseModules((prev) => prev.filter((m) => m.id !== dragged.id));
        return;
      }

      const oldIndex = courseModules.findIndex((m) => m.id === active.id);
      const newIndex = courseModules.findIndex((m) => m.id === over.id);
      if (oldIndex < 0 || newIndex < 0 || oldIndex === newIndex) return;

      setCourseModules((prev) => arrayMove(prev, oldIndex, newIndex));
      return;
    }

    if (source === 'library' && dragged) {
      if (!over || !isOverCourseArea(over.id)) return;

      const overId = String(over.id);
      const insertIndex =
        overId === COURSE_MODULE_DROP_ZONE_ID
          ? courseModules.length
          : Math.max(0, courseModules.findIndex((m) => m.id === overId));

      // Add vào course (local)
      setCourseModules((prev) => {
        if (prev.some((m) => m.id === dragged.id)) return prev;
        const next = [...prev];
        next.splice(insertIndex, 0, dragged);
        return next;
      });
    }
  };

  return {
    courseModules,
    libraryModules,
    librarySearchInput,
    setLibrarySearchInput,
    libraryPage,
    setLibraryPage,
    libraryTotalPages: libraryQuery.data?.totalPages ?? 0,
    libraryLoading: libraryQuery.isLoading,
    courseModulesLoading: courseModulesQuery.isLoading,
    isSaving: saveMutation.isPending,
    hasChanges,
    activeDragModule,
    isOverCourseZone,
    isOverLibraryZone,
    sensors,
    collisionDetection: closestCenter,
    addModule,
    removeModule,
    saveChanges,
    onDragStart,
    onDragOver,
    onDragEnd,
    onDragCancel,
  };
}
