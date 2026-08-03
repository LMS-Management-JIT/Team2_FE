import React, { useEffect, useRef, useState } from 'react';
import { Loader2, X } from 'lucide-react';
import { toast } from 'sonner';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import Link from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';
import TextAlign from '@tiptap/extension-text-align';
import Highlight from '@tiptap/extension-highlight';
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
          toast.error(getErrorMessage(err, 'Không thể tải bài học'));
          onCloseRef.current();
        })
        .finally(() => setIsLoadingDetail(false));
      return;
    }

    setFormData(EMPTY_FORM);
    setOriginalData(EMPTY_FORM);
  }, [isOpen, lessonId]);

  const setField = <K extends keyof LessonRequest>(key: K, value: LessonRequest[K]) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const editor = useEditor({
    // immediatelyRender: false,
    extensions: [
      StarterKit,
      Image,
      Placeholder.configure({
        placeholder: 'Nội dung bài học...',
      }),
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      Highlight,
      Link.configure({
        openOnClick: false,
        autolink: true,
        linkOnPaste: true,
      }),
    ],
    content: formData.content ?? '',
    editable: !isSubmitting,
    onUpdate: ({ editor }) => {
      setField('content', editor.getHTML());
    },
    editorProps: {
      attributes: {
        class: 'prose prose-sm max-w-none focus:outline-none min-h-[160px] px-3 py-2',
      },
    },
  });

  useEffect(() => {
    if (!editor || editor.isDestroyed) return;

    const html = formData.content ?? '';

    if (editor.getHTML() !== html) {
      editor.commands.setContent(html);
    }
  }, [editor, lessonId]);

  if (!isOpen) return null;

  const buildPayload = (): LessonRequest | null => {
    const lessonName = formData.lessonName.trim();
    if (!lessonName) {
      toast.error('Tên bài học là bắt buộc');
      return null;
    }
    if (lessonName.length > 255) {
      toast.error('Tên bài học không được vượt quá 255 ký tự');
      return null;
    }
    if (formData.duration != null && formData.duration < 0) {
      toast.error('Thời lượng phải lớn hơn hoặc bằng 0');
      return null;
    }
    if (formData.description && formData.description.length > 1000) {
      toast.error('Mô tả không được vượt quá 1000 ký tự');
      return null;
    }
    if (!formData.type) {
      toast.error('Loại bài học là bắt buộc');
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
        toast.success('Cập nhật bài học thành công');
        onSuccess?.(updated);
      } else {
        const created = await lessonService.createLesson(payload);
        toast.success('Tạo bài học thành công');
        onSuccess?.(created);
      }
      onClose();
    } catch (err) {
      toast.error(
        getErrorMessage(err, isEditMode ? 'Không thể cập nhật bài học' : 'Không thể tạo bài học'),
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
            {isEditMode ? 'Cập nhật bài học' : 'Tạo bài học'}
          </h2>

          {isLoadingDetail ? (
            <div className="flex items-center justify-center py-16 text-slate-400">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Tên bài học <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  maxLength={255}
                  value={formData.lessonName}
                  onChange={(e) => setField('lessonName', e.target.value)}
                  placeholder="ví dụ: Giới thiệu về React"
                  disabled={isSubmitting}
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Loại <span className="text-red-500">*</span>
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
                    Thời lượng (phút)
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
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">Ngôn ngữ</label>
                  <input
                    type="text"
                    value={formData.language ?? ''}
                    onChange={(e) => setField('language', e.target.value)}
                    placeholder="ví dụ: JavaScript"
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
                  Đã xuất bản
                </label>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">Mô tả</label>
                <textarea
                  rows={2}
                  maxLength={1000}
                  value={formData.description ?? ''}
                  onChange={(e) => setField('description', e.target.value)}
                  placeholder="Mô tả ngắn..."
                  disabled={isSubmitting}
                  className={`${inputClass} resize-y`}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">Nội dung</label>
                <div className="rounded-xl border border-gray-300 bg-white overflow-hidden">
                  <EditorToolbar editor={editor} />
                  <EditorContent editor={editor} className="min-h-[160px] p-3" />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">URL Video</label>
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
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">URL Hình ảnh</label>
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
                <label className="mb-1.5 block text-sm font-medium text-gray-700">Mã khởi đầu</label>
                <textarea
                  rows={3}
                  value={formData.starterCode ?? ''}
                  onChange={(e) => setField('starterCode', e.target.value)}
                  placeholder="// mã khởi đầu"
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
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || (isEditMode && !hasChanges)}
                  className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-8 py-2.5 font-medium text-white transition-colors hover:bg-orange-600 disabled:cursor-not-allowed disabled:bg-gray-400"
                >
                  {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  {isSubmitting ? 'Đang lưu...' : isEditMode ? 'Cập nhật' : 'Tạo'}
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

const EditorToolbar = ({ editor }: { editor: ReturnType<typeof useEditor> }) => {
  if (!editor) return null;

  const btn =
    'inline-flex items-center justify-center rounded-lg p-2 text-gray-600 transition-colors hover:bg-gray-100 disabled:opacity-40';

  return (
    <div className="flex flex-wrap items-center gap-1 border-b border-gray-200 bg-gray-50 px-2 py-1.5">
      <button type="button" className={btn} onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} disabled={!editor.can().chain().focus().toggleHeading({ level: 1 }).run()}>
        <span className="text-xs font-bold">H1</span>
      </button>
      <button type="button" className={btn} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} disabled={!editor.can().chain().focus().toggleHeading({ level: 2 }).run()}>
        <span className="text-xs font-bold">H2</span>
      </button>
      <div className="mx-1 h-4 w-px bg-gray-300" />
      <button type="button" className={btn} onClick={() => editor.chain().focus().toggleBold().run()} disabled={!editor?.can().chain().focus().toggleBold().run()}>
        <span className="text-sm font-bold">B</span>
      </button>
      <button type="button" className={btn} onClick={() => editor.chain().focus().toggleItalic().run()} disabled={!editor.can().chain().focus().toggleItalic().run()}>
        <span className="text-sm italic">I</span>
      </button>
      <button type="button" className={btn} onClick={() => editor.chain().focus().toggleStrike().run()} disabled={!editor.can().chain().focus().toggleStrike().run()}>
        <span className="text-sm line-through">S</span>
      </button>
      <button type="button" className={btn} onClick={() => editor.chain().focus().toggleHighlight().run()} disabled={!editor.can().chain().focus().toggleHighlight().run()}>
        <span className="text-sm">H</span>
      </button>
      <div className="mx-1 h-4 w-px bg-gray-300" />
      <button type="button" className={btn} onClick={() => editor.chain().focus().setTextAlign('left').run()} disabled={!editor.can().chain().focus().setTextAlign('left').run()}>
        <span className="text-sm">Left</span>
      </button>
      <button type="button" className={btn} onClick={() => editor.chain().focus().setTextAlign('center').run()} disabled={!editor.can().chain().focus().setTextAlign('center').run()}>
        <span className="text-sm">Center</span>
      </button>
      <button type="button" className={btn} onClick={() => editor.chain().focus().setTextAlign('right').run()} disabled={!editor.can().chain().focus().setTextAlign('right').run()}>
        <span className="text-sm">Right</span>
      </button>
      <div className="mx-1 h-4 w-px bg-gray-300" />
      <button type="button" className={btn} onClick={() => editor.chain().focus().toggleBulletList().run()} disabled={!editor.can().chain().focus().toggleBulletList().run()}>
        <span className="text-sm">• List</span>
      </button>
      <button type="button" className={btn} onClick={() => editor.chain().focus().toggleOrderedList().run()} disabled={!editor.can().chain().focus().toggleOrderedList().run()}>
        <span className="text-sm">1. List</span>
      </button>
      <div className="mx-1 h-4 w-px bg-gray-300" />
      <button type="button" className={btn} onClick={() => { const url = window.prompt('Nhập URL liên kết:'); if (url) editor.chain().focus().setLink({ href: url }).run(); }} disabled={!editor.can().chain().focus().setLink({ href: '' }).run()}>
        <span className="text-sm underline">Link</span>
      </button>
      <button type="button" className={btn} onClick={() => { const url = window.prompt('Nhập URL hình ảnh:'); if (url) editor.chain().focus().setImage({ src: url }).run(); }}>
        <span className="text-sm">🖼 Image</span>
      </button>
      <div className="mx-1 h-4 w-px bg-gray-300" />
      <button type="button" className={btn} onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().run()}>
        <span className="text-xs">Clear</span>
      </button>
    </div>
  );
};