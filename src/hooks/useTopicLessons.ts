import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  topicLessonService,
  type TopicLessonQuery,
  type TopicLessonStatus,
} from '../services/topicLessonService';

export const topicLessonKeys = {
  all: ['topic-lessons'] as const,
  list: (params: TopicLessonQuery) => [...topicLessonKeys.all, 'list', params] as const,
};

export function useTopicLessons(params: TopicLessonQuery, enabled = true) {
  return useQuery({
    queryKey: topicLessonKeys.list(params),
    queryFn: () => topicLessonService.getByTopic(params),
    enabled: enabled && !!params.topicId,
  });
}

export function useAddTopicLesson(topicId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (lessonId: string) => topicLessonService.addLesson(topicId, { lessonId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: topicLessonKeys.all });
    },
  });
}

export function useRemoveTopicLesson(topicId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (lessonId: string) => topicLessonService.removeLesson(topicId, lessonId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: topicLessonKeys.all });
    },
  });
}

export function useReorderTopicLessons(topicId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (lessonIds: string[]) => topicLessonService.reorder(topicId, { lessonIds }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: topicLessonKeys.all });
    },
  });
}

export type { TopicLessonStatus };
