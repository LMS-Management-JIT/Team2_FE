import { useState, useCallback } from 'react';
import { lessonService, type LessonResponse, type LessonRequest } from '../services/lessonService';

export const useLesson = () => {
  const [topicLessons, setTopicLessons] = useState<LessonResponse[]>([]);
  const [libraryLessons, setLibraryLessons] = useState<LessonResponse[]>([]);
  const [libraryTotalPages, setLibraryTotalPages] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isLibraryLoading, setIsLibraryLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchLessonsByTopic = useCallback(async (topicId: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await lessonService.getLessonsByTopic(topicId);
      setTopicLessons(data);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Không thể tải lessons của topic';
      setError(message);
      setTopicLessons([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchLessonLibrary = useCallback(async (params?: Record<string, unknown>) => {
    setIsLibraryLoading(true);
    setError(null);
    try {
      const page = ((params?.page as number) ?? 1) - 1;
      const size = (params?.size as number) ?? 10;
      const name = (params?.name as string) ?? '';
      const response = await lessonService.getLessons(page, size, name);
      setLibraryLessons(response.data);
      setLibraryTotalPages(response.totalPages);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Không thể tải lesson library';
      setError(message);
      setLibraryLessons([]);
      setLibraryTotalPages(0);
    } finally {
      setIsLibraryLoading(false);
    }
  }, []);

  const createLesson = async (payload: LessonRequest) => {
    try {
      await lessonService.createLesson(payload);
      return { success: true as const };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Lỗi khi tạo lesson';
      return { success: false as const, message };
    }
  };

  const saveOrder = async (topicId: string, lessonIds: string[]) => {
    try {
      await lessonService.saveTopicLessonOrder(topicId, lessonIds);
      return { success: true as const };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Lỗi khi lưu thứ tự lesson';
      return { success: false as const, message };
    }
  };

  const assignToTopic = async (topicId: string, lessonId: string) => {
    try {
      await lessonService.assignLessonToTopic(topicId, lessonId);
      return { success: true as const };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Lỗi khi gán lesson vào topic';
      return { success: false as const, message };
    }
  };

  const removeFromTopic = async (topicId: string, lessonId: string) => {
    try {
      await lessonService.removeLessonFromTopic(topicId, lessonId);
      return { success: true as const };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Lỗi khi gỡ lesson khỏi topic';
      return { success: false as const, message };
    }
  };

  return {
    topicLessons,
    libraryLessons,
    libraryTotalPages,
    isLoading,
    isLibraryLoading,
    error,
    setTopicLessons,
    fetchLessonsByTopic,
    fetchLessonLibrary,
    createLesson,
    saveOrder,
    assignToTopic,
    removeFromTopic,
  };
};
