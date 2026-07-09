import { Pencil, Trash2 } from "lucide-react";
import type { StudentResponse } from "../../services/studentService";

type StudentTableProps = {
  students: StudentResponse[];
  onEdit:(student:StudentResponse)=>void;
  onDelete: (student: StudentResponse) => void;
  onView: (student: StudentResponse) => void;
};



export default function StudentTable({
  students,
  onEdit,
  onDelete,
  onView,
}: 

StudentTableProps) {
  return (
    <div className="overflow-hidden rounded-lg border border-orange-500">
      <table className="w-full">
        <thead className="bg-orange-500 text-white">
          <tr>
            <th className="px-4 py-3 text-left">Họ tên</th>
            <th className="px-4 py-3 text-left">SĐT</th>
            <th className="px-4 py-3 text-left">Email</th>
            <th className="px-4 py-3 text-left">Lớp học</th>
            <th className="px-4 py-3 text-left">Trạng thái</th>
            <th className="px-4 py-3 text-center">Thao tác</th>
          </tr>
        </thead>

        <tbody>
          {students.map((student) => (
            <tr 
              key={student.id} 
              className="transition-colors duration-200 hover:bg-orange-100"
              onClick={(e) => {
                // Nếu click vào button thì không trigger onView
                if ((e.target as HTMLElement).closest('button')) return;
                onView(student);
              }}
            >
              <td className="px-4 py-3 font-medium">
                {student.fullName}
              </td>

              <td className="px-4 py-3">
                {student.phoneNumber}
              </td>

              <td className="px-4 py-3">
                {student.email}
              </td>

              <td className="px-4 py-3">
                {student.classes?.map(c => c.className).join(", ")}
              </td>

              <td className="px-4 py-3">
                {student.status}
              </td>

              <td className="px-4 py-3">
                <div className="flex justify-center gap-3">
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      onEdit(student);
                    }}
                    className="p-1 hover:bg-orange-100 rounded"
                  >
                    <Pencil
                      size={18}
                      className="text-orange-500"
                    />
                  </button>

                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(student);
                    }}
                    className="p-1 hover:bg-red-100 rounded"
                  >
                    <Trash2
                      size={18}
                      className="text-red-500"
                    />
                  </button>
                </div>
              </td>
            </tr>
          ))}

          {students.length === 0 && (
            <tr>
              <td
                colSpan={7}
                className="py-6 text-center text-gray-500"
              >
                Không có dữ liệu
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}