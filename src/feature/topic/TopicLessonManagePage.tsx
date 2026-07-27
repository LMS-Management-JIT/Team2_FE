import React from 'react';
import { DndContext, DragOverlay } from '@dnd-kit/core';
import { BookOpen, Layers, Library } from 'lucide-react';
import DeleteLessonModal from '../../components/lesson/DeleteLessonModal';
import LessonFormModal from '../../components/lesson/LessonFormModal';
import LessonLibrary from '../../components/lesson/LessonLibrary';
import TopicLessonPanel from '../../components/lesson/TopicLessonPanel';
import DeleteTopicModal from '../../components/topic/DeleteTopicModal';
import TopicFormModal from '../../components/topic/TopicFormModal';
import TopicSidebar from '../../components/topic/TopicSidebar';
import {
  useTopicLessonManage,
  type MobileTab,
} from '../../hooks/useTopicLessonManage';
import { cn } from '../../utils/cn';

const TABS: { id: MobileTab; label: string; icon: React.ReactNode }[] = [
  { id: 'topics', label: 'Topics', icon: <BookOpen size={15} /> },
  { id: 'lessons', label: 'Lessons', icon: <Layers size={15} /> },
  { id: 'library', label: 'Library', icon: <Library size={15} /> },
];

const panelVisibility = (active: boolean) =>
  cn('h-full min-h-0', active ? 'flex w-full' : 'hidden', 'lg:flex');

const TopicLessonManagePage: React.FC = () => {
  const m = useTopicLessonManage();

  return (
    <div className="-m-3 flex h-[calc(100vh-4rem-1.5rem)] flex-col bg-[#F8FAFC] sm:-m-6 sm:h-[calc(100vh-4rem-3rem)]">
      <nav className="flex gap-1 border-b border-slate-200 bg-white px-3 py-2 lg:hidden">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => m.setMobileTab(tab.id)}
            className={cn(
              'inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-xs font-semibold transition',
              m.mobileTab === tab.id
                ? 'bg-orange-50 text-orange-700 ring-1 ring-orange-200'
                : 'text-slate-500 hover:bg-slate-50',
            )}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </nav>

      {m.errorMessage && (
        <div className="mx-3 mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600 sm:mx-4">
          {m.errorMessage}
        </div>
      )}

      <DndContext
        sensors={m.sensors}
        collisionDetection={m.collisionDetection}
        onDragStart={m.onDragStart}
        onDragOver={m.onDragOver}
        onDragEnd={m.onDragEnd}
        onDragCancel={m.onDragCancel}
      >
        <div className="flex min-h-0 flex-1 gap-3 p-3 sm:p-4">
          <div className={panelVisibility(m.mobileTab === 'topics')}>
            <TopicSidebar
              topics={m.topics}
              selectedTopicId={m.selectedTopic?.id ?? null}
              search={m.topicSearchInput}
              isLoading={m.topicsLoading}
              currentPage={m.topicPage}
              totalPages={m.topicTotalPages}
              onSearchChange={m.setTopicSearchInput}
              onSelect={m.selectTopic}
              onCreate={m.openCreateTopicModal}
              onEdit={m.openEditTopicModal}
              onDelete={m.requestDeleteTopic}
              onPageChange={m.setTopicPage}
            />
          </div>

          <div className={cn(panelVisibility(m.mobileTab === 'lessons'), 'min-w-0 flex-1')}>
            <TopicLessonPanel
              topic={m.selectedTopic}
              lessons={m.localLessons}
              isLoading={m.topicLessonsLoading}
              isSaving={m.isSaving}
              hasOrderChanged={m.hasOrderChanged}
              isOverDropZone={m.isOverDropZone}
              onSaveOrder={m.saveOrder}
            />
          </div>

          <div className={panelVisibility(m.mobileTab === 'library')}>
            <LessonLibrary
              lessons={m.libraryLessons}
              search={m.librarySearchInput}
              typeFilter={m.typeFilter}
              isLoading={m.libraryLoading}
              disabled={!m.selectedTopic}
              isOverDropZone={m.isOverLibraryDropZone}
              currentPage={m.libraryPage}
              totalPages={m.libraryTotalPages}
              onSearchChange={m.setLibrarySearchInput}
              onTypeFilterChange={m.handleTypeFilterChange}
              onPageChange={m.setLibraryPage}
              onAddLesson={m.openCreateLessonModal}
              onAssign={m.assignLesson}
              onEditLesson={m.openEditLessonModal}
              onDeleteLesson={m.requestDeleteLesson}
            />
          </div>
        </div>

        <DragOverlay dropAnimation={null}>
          {m.activeDragLesson && (
            <div className="w-72 cursor-grabbing rounded-2xl border border-orange-300 bg-white px-3 py-2.5 shadow-xl ring-2 ring-orange-200">
              <p className="truncate text-sm font-semibold text-slate-900">
                {m.activeDragLesson.name}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {m.activeDragLesson.type} · {m.activeDragLesson.durationMinutes}m
              </p>
            </div>
          )}
        </DragOverlay>
      </DndContext>

      <LessonFormModal
        isOpen={m.isLessonModalOpen}
        lessonId={m.editingLessonId}
        onClose={m.closeLessonModal}
        onSuccess={m.handleLessonSaved}
      />

      <DeleteLessonModal
        isOpen={!!m.lessonPendingDelete}
        lessonName={m.lessonPendingDelete?.name ?? ''}
        isDeleting={m.isDeletingLesson}
        onClose={m.cancelDeleteLesson}
        onConfirm={m.confirmDeleteLesson}
      />

      <TopicFormModal
        isOpen={m.isTopicModalOpen}
        topic={m.editingTopic}
        onClose={m.closeTopicModal}
        onSubmit={m.submitTopicForm}
      />

      <DeleteTopicModal
        isOpen={!!m.topicPendingDelete}
        topicName={m.topicPendingDelete?.topicName ?? ''}
        isDeleting={m.isDeletingTopic}
        onClose={m.cancelDeleteTopic}
        onConfirm={m.confirmDeleteTopic}
      />
    </div>
  );
};

export default TopicLessonManagePage;
