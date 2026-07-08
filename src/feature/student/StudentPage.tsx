import { useState } from "react";

import StudentModal from "../../components/student/StudentModal";
import StudentTable from "../../components/student/StudentTable";
import StudentToolbar from "../../components/student/StudentToolbar";
import { useStudent } from "../../hooks/student/useStudent";
import StudentForm from "../../components/student/StudentForm";
import type { StudentResponse } from "../../services/studentService";
import { useDeleteStudent } from "../../hooks/student/useDeleteStudent";
import StudentDetail from "../../components/student/StudentDetail";

export function StudentPage() {
  const { data, error, isLoading } = useStudent();

  const [editingStudent, setEditingStudent] =
  useState<StudentResponse | null>(null);

  const deleteStudentMutation = useDeleteStudent();

  const [viewStudent, setViewStudent] =
    useState<StudentResponse | null>(null);

  const [openDetail, setOpenDetail] =
    useState(false);

  const [openModal, setOpenModal] = useState(false);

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
      students={data ?? []}
      onEdit={(student) => {
        setEditingStudent(student);
        setOpenModal(true);
      }}
      onDelete={(student) => {
        const confirmed = window.confirm(
          `Bạn có chắc muốn xóa học viên "${student.fullName}" không?`
        );

        if (!confirmed) return;

        deleteStudentMutation.mutate({
          id: student.id,
          deletedBy: "admin",
        });
      }}
        onView={(student) => {
          setViewStudent(student);
          setOpenDetail(true);
        }}
    />

    <StudentModal
      open={openModal}
      onClose={() => {
        setEditingStudent(null);
        setOpenModal(false);
      }}
    >
    <StudentForm
      student={editingStudent}
      onSuccess={() => {
        setEditingStudent(null);
        setOpenModal(false);
      }}
    />
    </StudentModal>
    <StudentModal
      open={openDetail}
      title="Chi tiết học viên"
      onClose={() => setOpenDetail(false)}
    >
      {viewStudent && (
        <StudentDetail student={viewStudent} />
      )}
    </StudentModal>
    </section>
  );
}

export default StudentPage;