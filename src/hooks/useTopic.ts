import { useState, useCallback } from 'react';
import { topicService, type TopicResponse, type TopicRequest } from '../services/topicService';

export const useTopic = () => {
  const [topics, setTopics] = useState<TopicResponse[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTopics = useCallback(async (params?: Record<string, unknown>) => {
    setIsLoading(true);
    setError(null);
    try {
      const page = ((params?.page as number) ?? 1) - 1;
      const size = (params?.size as number) ?? 10;
      const name = (params?.name as string) ?? '';
      const response = await topicService.getTopics(page, size, name);
      setTopics(response.data);
      setTotalPages(response.totalPages);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Không thể tải danh sách topic';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createTopic = async (payload: TopicRequest) => {
    setIsLoading(true);
    setError(null);
    try {
      await topicService.createTopic(payload);
      return { success: true as const };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Lỗi khi tạo topic';
      setError(message);
      return { success: false as const, message };
    } finally {
      setIsLoading(false);
    }
  };

  const updateTopic = async (id: string, payload: TopicRequest) => {
    setIsLoading(true);
    setError(null);
    try {
      await topicService.updateTopic(id, payload);
      return { success: true as const };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Lỗi khi cập nhật topic';
      setError(message);
      return { success: false as const, message };
    } finally {
      setIsLoading(false);
    }
  };

  const removeTopic = async (id: string) => {
    setIsLoading(true);
    setError(null);
    try {
      await topicService.deleteTopic(id);
      return { success: true as const };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Lỗi khi xóa topic';
      setError(message);
      return { success: false as const, message };
    } finally {
      setIsLoading(false);
    }
  };

  return {
    topics,
    totalPages,
    isLoading,
    error,
    fetchTopics,
    createTopic,
    updateTopic,
    removeTopic,
  };
};
