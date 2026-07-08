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
            <tr key={student.id} className="cursor-pointer transition-colors duration-200 hover:bg-orange-100">

              <td
                onClick={() => onView(student)}
                className="cursor-pointer px-4 py-3 text-blue-600 hover:underline"
              >
                {student.fullName}
              </td>

              <td className="px-4 py-3">
                {student.phoneNumber}
              </td>

              <td className="px-4 py-3">
                {student.email}
              </td>

              <td className="px-4 py-3">
                {student.classNames?.join(", ") || "-"}
              </td>

              <td className="px-4 py-3">
                {student.status}
              </td>

              <td className="px-4 py-3">
                <div className="flex justify-center gap-3">
                  <button onClick={()=>onEdit(student)}>
                    <Pencil
                      size={18}
                      className="text-orange-500"
                    />
                  
                  </button>
                  

                  <button onClick={() => onDelete(student)}>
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