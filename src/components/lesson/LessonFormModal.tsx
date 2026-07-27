import React, { useEffect, useRef, useState } from 'react';
import { Loader2, X } from 'lucide-react';
import { toast } from 'sonner';
import { LESSON_TYPE_LABEL } from '../../constants/lessonUi';
import {
  lessonService,
  type LessonRequest,
  type LessonResponse,
  type LessonType,
} from '../../services/lessonService';
import { getErrorMessage } from '../../utils/errorMessage';

const LESSON_TYPES: LessonType[] = ['READING', 'LECTURE', 'PRACTICE'];

const EMPTY_FORM: LessonRequest = {
  lessonName: '',
  published: false,
  content: '',
  videoUrl: '',
  imageUrl: '',
  duration: 0,
  description: '',
  starterCode: '',
  language: '',
  type: 'READING',
};

const toForm = (lesson: LessonResponse): LessonRequest => ({
  lessonName: lesson.lessonName || lesson.name || '',
  published: lesson.published ?? false,
  content: lesson.content ?? '',
  videoUrl: lesson.videoUrl ?? '',
  imageUrl: lesson.imageUrl ?? '',
  duration: lesson.duration ?? lesson.durationMinutes ?? 0,
  description: lesson.description ?? '',
  starterCode: lesson.starterCode ?? '',
  language: lesson.language ?? '',
  type: lesson.type,
});

const emptyToNull = (value?: string | null) => {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
};

interface LessonFormModalProps {
  isOpen: boolean;
  lessonId?: string | null;
  onClose: () => void;
  onSuccess?: (lesson?: LessonResponse) => void;
}

const LessonFormModal: React.FC<LessonFormModalProps> = ({
  isOpen,
  lessonId = null,
  onClose,
  onSuccess,
}) => {
  const [formData, setFormData] = useState<LessonRequest>(EMPTY_FORM);
  const [originalData, setOriginalData] = useState<LessonRequest>(EMPTY_FORM);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isEditMode = !!lessonId;

  // keep the latest onClose without re-running the load effect on every parent render
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen) return;

    if (lessonId) {
      setIsLoadingDetail(true);
      lessonService
        .getLessonById(lessonId)
        .then((lesson) => {
          const data = toForm(lesson);
          setFormData(data);
          setOriginalData(data);
        })
        .catch((err) => {
          toast.error(getErrorMessage(err, 'Failed to load lesson'));
          onCloseRef.current();
        })
        .finally(() => setIsLoadingDetail(false));
      return;
    }

    setFormData(EMPTY_FORM);
    setOriginalData(EMPTY_FORM);
  }, [isOpen, lessonId]);

  if (!isOpen) return null;

  const setField = <K extends keyof LessonRequest>(key: K, value: LessonRequest[K]) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const buildPayload = (): LessonRequest | null => {
    const lessonName = formData.lessonName.trim();
    if (!lessonName) {
      toast.error('Lesson name is required');
      return null;
    }
    if (lessonName.length > 255) {
      toast.error('Lesson name must not exceed 255 characters');
      return null;
    }
    if (formData.duration != null && formData.duration < 0) {
      toast.error('Duration must be greater than or equal to 0');
      return null;
    }
    if (formData.description && formData.description.length > 1000) {
      toast.error('Description must not exceed 1000 characters');
      return null;
    }
    if (!formData.type) {
      toast.error('Lesson type is required');
      return null;
    }

    return {
      lessonName,
      published: !!formData.published,
      content: emptyToNull(formData.content),
      videoUrl: emptyToNull(formData.videoUrl),
      imageUrl: emptyToNull(formData.imageUrl),
      duration: Number(formData.duration ?? 0),
      description: emptyToNull(formData.description),
      starterCode: emptyToNull(formData.starterCode),
      language: emptyToNull(formData.language),
      type: formData.type,
    };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = buildPayload();
    if (!payload) return;

    setIsSubmitting(true);
    try {
      if (isEditMode && lessonId) {
        const updated = await lessonService.updateLesson(lessonId, payload);
        toast.success('Lesson updated successfully');
        onSuccess?.(updated);
      } else {
        const created = await lessonService.createLesson(payload);
        toast.success('Lesson created successfully');
        onSuccess?.(created);
      }
      onClose();
    } catch (err) {
      toast.error(
        getErrorMessage(err, isEditMode ? 'Failed to update lesson' : 'Failed to create lesson'),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const hasChanges =
    isEditMode &&
    (formData.lessonName.trim() !== originalData.lessonName.trim() ||
      formData.published !== originalData.published ||
      formData.type !== originalData.type ||
      Number(formData.duration ?? 0) !== Number(originalData.duration ?? 0) ||
      (formData.content ?? '') !== (originalData.content ?? '') ||
      (formData.videoUrl ?? '') !== (originalData.videoUrl ?? '') ||
      (formData.imageUrl ?? '') !== (originalData.imageUrl ?? '') ||
      (formData.description ?? '') !== (originalData.description ?? '') ||
      (formData.starterCode ?? '') !== (originalData.starterCode ?? '') ||
      (formData.language ?? '') !== (originalData.language ?? ''));

  const inputClass =
    'w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm text-gray-800 outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 disabled:opacity-50';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-lg">
        <button
          type="button"
          onClick={onClose}
          disabled={isSubmitting}
          className="absolute top-4 right-4 z-10 text-gray-400 hover:text-gray-600 disabled:opacity-50"
        >
          <X size={22} />
        </button>

        <div className="p-6 md:p-8">
          <h2 className="mb-6 text-2xl font-bold text-gray-900">
            {isEditMode ? 'Update Lesson' : 'Create Lesson'}
          </h2>

          {isLoadingDetail ? (
            <div className="flex items-center justify-center py-16 text-slate-400">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Lesson name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  maxLength={255}
                  value={formData.lessonName}
                  onChange={(e) => setField('lessonName', e.target.value)}
                  placeholder="e.g. Introduction to React"
                  disabled={isSubmitting}
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Type <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.type}
                    onChange={(e) => setField('type', e.target.value as LessonType)}
                    disabled={isSubmitting}
                    className={inputClass}
                  >
                    {LESSON_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {LESSON_TYPE_LABEL[type]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Duration (minutes)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={formData.duration ?? 0}
                    onChange={(e) => setField('duration', Number(e.target.value) || 0)}
                    disabled={isSubmitting}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">Language</label>
                  <input
                    type="text"
                    value={formData.language ?? ''}
                    onChange={(e) => setField('language', e.target.value)}
                    placeholder="e.g. JavaScript"
                    disabled={isSubmitting}
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  id="lesson-published"
                  type="checkbox"
                  checked={!!formData.published}
                  onChange={(e) => setField('published', e.target.checked)}
                  disabled={isSubmitting}
                  className="h-4 w-4 rounded border-gray-300 text-orange-500 focus:ring-orange-500"
                />
                <label htmlFor="lesson-published" className="text-sm font-medium text-gray-700">
                  Published
                </label>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">Description</label>
                <textarea
                  rows={2}
                  maxLength={1000}
                  value={formData.description ?? ''}
                  onChange={(e) => setField('description', e.target.value)}
                  placeholder="Short description..."
                  disabled={isSubmitting}
                  className={`${inputClass} resize-y`}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">Content</label>
                <textarea
                  rows={3}
                  value={formData.content ?? ''}
                  onChange={(e) => setField('content', e.target.value)}
                  placeholder="Lesson content..."
                  disabled={isSubmitting}
                  className={`${inputClass} resize-y`}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">Video URL</label>
                  <input
                    type="url"
                    value={formData.videoUrl ?? ''}
                    onChange={(e) => setField('videoUrl', e.target.value)}
                    placeholder="https://..."
                    disabled={isSubmitting}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">Image URL</label>
                  <input
                    type="url"
                    value={formData.imageUrl ?? ''}
                    onChange={(e) => setField('imageUrl', e.target.value)}
                    placeholder="https://..."
                    disabled={isSubmitting}
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">Starter code</label>
                <textarea
                  rows={3}
                  value={formData.starterCode ?? ''}
                  onChange={(e) => setField('starterCode', e.target.value)}
                  placeholder="// starter code"
                  disabled={isSubmitting}
                  className={`${inputClass} font-mono text-xs resize-y`}
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isSubmitting}
                  className="rounded-xl bg-gray-100 px-6 py-2.5 font-medium text-gray-700 transition-colors hover:bg-gray-200 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || (isEditMode && !hasChanges)}
                  className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-8 py-2.5 font-medium text-white transition-colors hover:bg-orange-600 disabled:cursor-not-allowed disabled:bg-gray-400"
                >
                  {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  {isSubmitting ? 'Saving...' : isEditMode ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default LessonFormModal;
