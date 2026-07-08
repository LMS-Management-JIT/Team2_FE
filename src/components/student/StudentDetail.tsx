import type { StudentResponse } from "../../services/studentService";

type StudentDetailProps = {
  studentId?: string | null;
  student?: StudentResponse | null;
  isLoading?: boolean;
  error?: any;
};

const labelClass = "w-40 font-medium text-gray-700";

export default function StudentDetail({
  student,
  isLoading,
  error,
}: StudentDetailProps) {
  if (isLoading) {
    return <div className="py-20 text-center text-gray-500">Đang tải thông tin học viên...</div>;
  }

  if (error) {
    return <div className="py-20 text-center text-red-500">Không thể tải thông tin học viên</div>;
  }

  if (!student) {
    return <div className="py-20 text-center text-red-500">Không tìm thấy thông tin học viên!</div>;
  }

  return (
    <div className="space-y-5">

      <div className="flex">
        <span className={labelClass}>Họ và tên</span>
        <span>: {student.fullName}</span>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="flex">
          <span className={labelClass}>Số điện thoại</span>
          <span>: {student.phoneNumber}</span>
        </div>

        <div className="flex">
          <span className={labelClass}>Email</span>
          <span>: {student.email}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="flex">
          <span className={labelClass}>Ngày sinh</span>
          <span>
            : {student.dayOfBirth?.split("T")[0] ?? "-"}
          </span>
        </div>

        <div className="flex">
          <span className={labelClass}>Giới tính</span>
          <span>: {student.gender}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="flex">
          <span className={labelClass}>CCCD</span>
          <span>: {student.identityNumber}</span>
        </div>

        <div className="flex">
          <span className={labelClass}>Ngày cấp</span>
          <span>
            : {student.issueDate?.split("T")[0] ?? "-"}
          </span>
        </div>
      </div>

      <div className="flex">
        <span className={labelClass}>Nơi cấp</span>
        <span>: {student.issuePlace}</span>
      </div>

      <div className="flex">
        <span className={labelClass}>Địa chỉ</span>
        <span>: {student.address}</span>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="flex">
          <span className={labelClass}>Trình độ học vấn</span>
          <span>: {student.educationLevel}</span>
        </div>

        <div className="flex">
          <span className={labelClass}>Kết quả xét tuyển</span>
          <span>: {student.admissionResult}</span>
        </div>
      </div>
      <div className="flex items-start">
        <span className={labelClass}>Nội dung phỏng vấn</span>
        <span className="flex-1">
          : {student.interviewContent || "-"}
        </span>
      </div>
      <div className="flex items-start">
        <span className={labelClass}>Mô tả</span>
        <span className="flex-1 whitespace-pre-wrap">
          : {student.description || "-"}
        </span>
      </div>

      {/* Trạng thái học viên */}
      <div className="flex">
        <span className={labelClass}>Trạng thái học viên</span>
        <span className={`font-medium ${
          student.status === 'ACTIVE' ? 'text-green-600' : 'text-red-600'
        }`}>
          : {student.status}
        </span>
      </div>

      {/* Danh sách lớp học */}
      {student.classes && student.classes.length > 0 && (
        <div className="mt-6">
          <h3 className="text-lg font-semibold mb-3 text-gray-800">Lớp học đã đăng ký</h3>
          <div className="space-y-3">
            {student.classes.map((cls, index) => (
              <div key={index} className="border border-orange-200 rounded-lg p-4 bg-orange-50">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="font-medium text-gray-800">{cls.className}</div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    cls.status === 'STUDYING' ? 'bg-blue-100 text-blue-700' :
                    cls.status === 'WAITING' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-green-100 text-green-700'
                  }`}>
                    {cls.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
