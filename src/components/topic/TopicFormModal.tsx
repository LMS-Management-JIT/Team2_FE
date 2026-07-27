import React, { useEffect, useState } from 'react';
import { Loader2, X } from 'lucide-react';
import { toast } from 'sonner';
import type { TopicRequest, TopicResponse } from '../../services/topicService';

const EMPTY_FORM: TopicRequest = {
  topicName: '',
  description: '',
};

const toForm = (topic: TopicResponse): TopicRequest => ({
  topicName: topic.topicName,
  description: topic.description,
});

interface TopicFormModalProps {
  isOpen: boolean;
  topic?: TopicResponse | null;
  onClose: () => void;
  onSubmit: (payload: TopicRequest) => Promise<{ success: boolean; message?: string }>;
}

const TopicFormModal: React.FC<TopicFormModalProps> = ({ isOpen, topic = null, onClose, onSubmit }) => {
  const [formData, setFormData] = useState<TopicRequest>(EMPTY_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isEditMode = !!topic;

  useEffect(() => {
    if (!isOpen) return;
    setFormData(topic ? toForm(topic) : EMPTY_FORM);
  }, [isOpen, topic]);

  if (!isOpen) return null;

  const setField = <K extends keyof TopicRequest>(key: K, value: TopicRequest[K]) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const topicName = formData.topicName.trim();
    if (!topicName) {
      toast.error('Topic name is required');
      return;
    }
    if (topicName.length > 255) {
      toast.error('Topic name must not exceed 255 characters');
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await onSubmit(formData);
      if (result.success) {
        toast.success(isEditMode ? 'Topic updated successfully' : 'Topic created successfully');
        onClose();
      } else {
        toast.error(result.message ?? (isEditMode ? 'Failed to update topic' : 'Failed to create topic'));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    'w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm text-gray-800 outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 disabled:opacity-50';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-md rounded-2xl bg-white shadow-lg">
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
            {isEditMode ? 'Update Topic' : 'Create Topic'}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Topic name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                maxLength={255}
                value={formData.topicName}
                onChange={(e) => setField('topicName', e.target.value)}
                placeholder="e.g. Introduction to JavaScript"
                disabled={isSubmitting}
                autoFocus
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setField('description', e.target.value)}
                placeholder="Basic concepts of JavaScript programming"
                disabled={isSubmitting}
                rows={3}
                className={inputClass}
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
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-8 py-2.5 font-medium text-white transition-colors hover:bg-orange-600 disabled:cursor-not-allowed disabled:bg-gray-400"
              >
                {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {isSubmitting ? 'Saving...' : isEditMode ? 'Update' : 'Create'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default TopicFormModal;
