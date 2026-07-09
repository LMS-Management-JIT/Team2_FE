

import StudentModal from "../../components/student/StudentModal";
import StudentTable from "../../components/student/StudentTable";
import StudentToolbar from "../../components/student/StudentToolbar";
import { useState, useEffect } from "react";
import { useStudent } from "../../hooks/student/useStudent";
import { useStudentDetail } from "../../hooks/student/useStudentDetail";
import StudentForm from "../../components/student/StudentForm";
import type { StudentResponse } from "../../services/studentService";
import { useDeleteStudent } from "../../hooks/student/useDeleteStudent";
import StudentDetail from "../../components/student/StudentDetail";
import StudentDeleteModal from "../../components/student/StudentDeleteModal";

export function StudentPage() {
  const { data, error, isLoading } = useStudent();
  
  const [detailStudentId, setDetailStudentId] = useState<string | null>(null);
  const [editingStudentId, setEditingStudentId] = useState<string | null>(null);

  const { data: studentDetail, isLoading: isLoadingDetail, error: detailError } = useStudentDetail(detailStudentId || undefined);
  const { data: editingStudentDetail, isLoading: isLoadingEdit } = useStudentDetail(editingStudentId || undefined);

  const [editingStudent, setEditingStudent] = useState<StudentResponse | null>(null);

  const deleteStudentMutation = useDeleteStudent();

  const [openDetail, setOpenDetail] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<{ id: string; fullName: string } | null>(null);

  // Khi có dữ liệu detail cho edit, cập nhật state
  useEffect(() => {
    if (editingStudentDetail) {
      setEditingStudent(editingStudentDetail);
    }
  }, [editingStudentDetail]);

  if (isLoading) {
    return (
      <p className="grid min-h-80 place-items-center text-[#5f5e5a]">
        Đang tải...
      </p>
    );
  }

  if (error) {
    return (
      <p className="grid min-h-80 place-items-center text-red-500">
        Không thể tải danh sách học viên
      </p>
    );
  }

  return (
    <section aria-label="Danh sách học viên">
      <StudentToolbar onAdd={() => setOpenModal(true)} />

    <StudentTable
      students={data?.items ?? []}
      onEdit={(student) => {
        setEditingStudentId(student.id);
        setOpenModal(true);
      }}
      onDelete={(student) => {
        setSelectedStudent({ id: student.id, fullName: student.fullName });
        setIsDeleteModalOpen(true);
      }}
        onView={(student) => {
          setDetailStudentId(student.id);
          setOpenDetail(true);
        }}
    />

    <StudentModal
      open={openModal}
      onClose={() => {
        setEditingStudent(null);
        setEditingStudentId(null);
        setOpenModal(false);
      }}
    >
      {isLoadingEdit ? (
        <div className="py-20 text-center text-gray-500">Đang tải thông tin để chỉnh sửa...</div>
      ) : (
        <StudentForm
          student={editingStudent}
          isLoading={isLoadingEdit}
          onSuccess={() => {
            setEditingStudent(null);
            setEditingStudentId(null);
            setOpenModal(false);
          }}
        />
      )}
    </StudentModal>
    <StudentModal
      open={openDetail}
      title="Chi tiết học viên"
      onClose={() => {
        setOpenDetail(false);
        setDetailStudentId(null);
      }}
    >
      <StudentDetail 
        studentId={detailStudentId} 
        student={studentDetail} 
        isLoading={isLoadingDetail}
        error={detailError}
      />
    </StudentModal>

    <StudentDeleteModal
      isOpen={isDeleteModalOpen}
      studentName={selectedStudent?.fullName || ''}
      onClose={() => {
        setIsDeleteModalOpen(false);
        setSelectedStudent(null);
      }}
      onConfirm={() => {
        if (selectedStudent) {
          deleteStudentMutation.mutate({
            id: selectedStudent.id,
            deletedBy: "admin",
          });
          setIsDeleteModalOpen(false);
          setSelectedStudent(null);
        }
      }}
    />

    </section>
  );
}

export default StudentPage;