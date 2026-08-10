import React from 'react';
import { DndContext, DragOverlay } from '@dnd-kit/core';
import { Loader2, X } from 'lucide-react';
import { useModuleTopicPicker } from '../../hooks/useModuleTopicPicker';
import ModuleTopicLibrary from './ModuleTopicLibrary';
import ModuleTopicPanel from './ModuleTopicPanel';
import TopicFormModal from '../topic/TopicFormModal';

interface ModuleTopicModalProps {
  isOpen: boolean;
  moduleId?: string;
  moduleName?: string;
  moduleCode?: string;
  onClose: () => void;
}

const ModuleTopicModal: React.FC<ModuleTopicModalProps> = ({
  isOpen,
  moduleId,
  moduleName,
  moduleCode,
  onClose,
}) => {
  const m = useModuleTopicPicker(isOpen, moduleId);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="flex h-[85vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-lg">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="min-w-0">
            <h2 className="truncate text-lg font-bold text-slate-900">Thêm Topic vào Module</h2>
            {(moduleCode || moduleName) && (
              <p className="mt-0.5 truncate text-sm text-slate-500">
                {moduleCode}
                {moduleCode && moduleName ? ' · ' : ''}
                {moduleName}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
            aria-label="Đóng"
          >
            <X size={20} />
          </button>
        </div>

        <DndContext
          sensors={m.sensors}
          collisionDetection={m.collisionDetection}
          onDragStart={m.onDragStart}
          onDragOver={m.onDragOver}
          onDragEnd={m.onDragEnd}
          onDragCancel={m.onDragCancel}
        >
          {m.moduleTopicsLoading ? (
            <div className="flex flex-1 items-center justify-center">
              <div className="flex flex-col items-center gap-3">
                <Loader2 size={28} className="animate-spin text-orange-500" />
                <p className="text-sm font-medium text-slate-500">Đang tải dữ liệu...</p>
              </div>
            </div>
          ) : (
            <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4 lg:flex-row lg:overflow-hidden">
              <ModuleTopicPanel
                topics={m.moduleTopics}
                isOverDropZone={m.isOverModuleZone}
                onRemove={m.removeTopic}
              />
              <ModuleTopicLibrary
                topics={m.libraryTopics}
                search={m.librarySearchInput}
                isLoading={m.libraryLoading}
                isOverDropZone={m.isOverLibraryZone}
                currentPage={m.libraryPage}
                totalPages={m.libraryTotalPages}
                onSearchChange={m.setLibrarySearchInput}
                onPageChange={m.setLibraryPage}
                onCreateTopic={m.openCreateTopicModal}
                onAdd={m.addTopic}
              />
            </div>
          )}

          <DragOverlay dropAnimation={null}>
            {m.activeDragTopic && (
              <div className="w-72 cursor-grabbing rounded-2xl border border-orange-300 bg-white px-3 py-2.5 shadow-xl ring-2 ring-orange-200">
                <p className="truncate text-sm font-semibold text-slate-900">{m.activeDragTopic.topicName}</p>
              </div>
            )}
          </DragOverlay>
        </DndContext>

        <TopicFormModal
          isOpen={m.isTopicModalOpen}
          onClose={m.closeTopicModal}
          onSubmit={m.submitTopicForm}
        />

        <div className="flex justify-end gap-3 border-t border-slate-100 px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-6 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Hủy
          </button>
          <button
            type="button"
            onClick={m.saveChanges}
            disabled={!m.hasChanges || m.isSaving}
            className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {m.isSaving ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Đang lưu...
              </>
            ) : (
              'Lưu thay đổi'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModuleTopicModal;
