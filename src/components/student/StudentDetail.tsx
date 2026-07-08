import type { StudentResponse } from "../../services/studentService";

type StudentDetailProps = {
  student: StudentResponse;
};

const labelClass = "w-40 font-medium text-gray-700";

export default function StudentDetail({
  student,
}: StudentDetailProps) {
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
    </div>
  );
}