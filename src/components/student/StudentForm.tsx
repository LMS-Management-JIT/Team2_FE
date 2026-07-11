import { useForm } from "react-hook-form";
import { useEffect, useState } from "react";
import type { StudentRequest, StudentResponse, StudentClassRequest } from "../../services/studentService";
import { useCreateStudent } from "../../hooks/student/useCreateStudent";
import { useUpdateStudent } from "../../hooks/student/useUpdateStudent";
import { useClass } from "../../hooks/useClass";
import { Loader2 } from "lucide-react";

type StudentFormProps = {
  student?: StudentResponse | null;
  isLoading?: boolean;
  onSuccess: () => void;
};

export default function StudentForm({ onSuccess, student, isLoading = false }: StudentFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    setValue,
  } = useForm<StudentRequest>();

  const createStudentMutation = useCreateStudent();
  const updateStudentMutation = useUpdateStudent();
  const { classes, fetchClasses } = useClass();

  const [studentClasses, setStudentClasses] = useState<StudentClassRequest[]>([]);

  useEffect(() => {
    fetchClasses();
  }, [fetchClasses]);

  useEffect(() => {
    if (student) {
      // === EDIT MODE ===
      reset({
        fullName: student.fullName,
        phoneNumber: student.phoneNumber,
        email: student.email,
        dayOfBirth: student.dayOfBirth ? student.dayOfBirth.split("T")[0] : "",
        gender: student.gender,
        identityNumber: student.identityNumber,
        issueDate: student.issueDate ? student.issueDate.split("T")[0] : "",
        issuePlace: student.issuePlace,
        address: student.address,
        educationLevel: student.educationLevel,
        admissionResult: student.admissionResult,
        interviewContent: student.interviewContent || "",
        description: student.description || "",
        status: student.status || "ACTIVE",
      });

      setStudentClasses(
        student.classes?.map((c: any) => ({
          classId: c.classId || "",
          status: c.status || "STUDYING",
        })) || []
      );
    } else {
      // === CREATE MODE ===
      reset();
      setStudentClasses([{ classId: "", status: "STUDYING" }]);
    }
  }, [student, reset]);

  const onSubmit = (data: StudentRequest) => {
    const request: StudentRequest = {
      ...data,
      classes: studentClasses.filter(c => c.classId !== ""),
      dayOfBirth: data.dayOfBirth ? `${data.dayOfBirth}T00:00:00` : undefined,
      issueDate: data.issueDate ? `${data.issueDate}T00:00:00` : undefined,
    };

    if (student) {
      updateStudentMutation.mutate(
        { id: student.id, student: request },
        { onSuccess: () => { reset(); setStudentClasses([]); onSuccess(); } }
      );
    } else {
      createStudentMutation.mutate(request, {
        onSuccess: () => {
          reset();
          setStudentClasses([]);
          onSuccess();
        },
      });
    }
  };

  const addClass = () => {
    setStudentClasses([...studentClasses, { classId: "", status: "STUDYING" }]);
  };

  const removeClass = (index: number) => {
    setStudentClasses(studentClasses.filter((_, i) => i !== index));
  };

  const updateClassId = (index: number, classId: string) => {
    const newClasses = [...studentClasses];
    newClasses[index].classId = classId;
    setStudentClasses(newClasses);
  };

  const updateClassStatus = (index: number, status: string) => {
    const newClasses = [...studentClasses];
    newClasses[index].status = status;
    setStudentClasses(newClasses);
  };

  const isEditMode = !!student;

  return (
    <div className="w-full">

      <div className="bg-white border border-orange-400 rounded-xl p-8 shadow-sm">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Họ và tên + Trạng thái (chỉ hiện khi Edit) */}
          <div className="grid grid-cols-12 gap-6 items-center">
            <label className="col-span-3 font-medium text-gray-700">Họ và tên</label>
            <input
              {...register("fullName")}
              className="col-span-5 border border-gray-300 rounded-md p-3 focus:outline-none focus:ring-2 focus:ring-orange-500"
              placeholder="Nhập họ và tên"
              required
            />
            {isEditMode && (
              <div className="col-span-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Trạng thái học viên</label>
                <select {...register("status")} className="w-full border border-gray-300 rounded-md p-3">
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="INACTIVE">INACTIVE</option>
                </select>
              </div>
            )}
          </div>

          {/* SĐT + Email */}
          <div className="grid grid-cols-12 gap-6 items-center">
            <label className="col-span-3  font-medium text-gray-700">Email</label>
            <input {...register("email")} className="col-span-4 border border-gray-300 rounded-md p-3" required />
            <label className="col-span-2 text-right font-medium text-gray-700">Số điện thoại</label>
            <input {...register("phoneNumber")} className="col-span-3 border border-gray-300 rounded-md p-3" required />

          </div>

          {/* Ngày sinh + Giới tính */}
          <div className="grid grid-cols-12 gap-6 items-center">
            <label className="col-span-3 font-medium text-gray-700">Ngày sinh</label>
            <input type="date" {...register("dayOfBirth")} className="col-span-4 border border-gray-300 rounded-md p-3" />

            <label className="col-span-2 text-right font-medium text-gray-700">Giới tính</label>
            <select {...register("gender")} className="col-span-3 border border-gray-300 rounded-md p-3">
              <option value="">Chọn giới tính</option>
              <option value="Nam">Nam</option>
              <option value="Nữ">Nữ</option>
              <option value="Khác">Khác</option>
            </select>
          </div>

          {/* CCCD + Ngày cấp */}
          <div className="grid grid-cols-12 gap-6 items-center">
            <label className="col-span-3 font-medium text-gray-700">CCCD/CMND</label>
            <input {...register("identityNumber")} className="col-span-4 border border-gray-300 rounded-md p-3" />

            <label className="col-span-2 text-right font-medium text-gray-700">Ngày cấp</label>
            <input type="date" {...register("issueDate")} className="col-span-3 border border-gray-300 rounded-md p-3" />
          </div>

          {/* Nơi cấp + Địa chỉ */}
          <div className="grid grid-cols-12 gap-6 items-center">
            <label className="col-span-3 font-medium text-gray-700">Nơi cấp</label>
            <input {...register("issuePlace")} className="col-span-9 border border-gray-300 rounded-md p-3" />
          </div>

          <div className="grid grid-cols-12 gap-6 items-center">
            <label className="col-span-3 font-medium text-gray-700">Địa chỉ</label>
            <input {...register("address")} className="col-span-9 border border-gray-300 rounded-md p-3" />
          </div>

          {/* Trình độ + Kết quả */}
          <div className="grid grid-cols-12 gap-6 items-center">
            <label className="col-span-3 font-medium text-gray-700">Trình độ học vấn</label>
            <input {...register("educationLevel")} className="col-span-4 border border-gray-300 rounded-md p-3" />

            <label className="col-span-2 text-right font-medium text-gray-700">Kết quả</label>
            <input {...register("admissionResult")} className="col-span-3 border border-gray-300 rounded-md p-3" />
          </div>

          {/* Phỏng vấn + Mô tả */}
          <div className="grid grid-cols-12 gap-6 items-start">
            <label className="col-span-3 font-medium mt-2 text-gray-700">Nội dung phỏng vấn</label>
            <textarea
              {...register("interviewContent")}
              className="col-span-9 border border-gray-300 rounded-md p-3 h-24 focus:outline-none focus:ring-2 focus:ring-orange-500"
              placeholder="Nhập nội dung phỏng vấn..."
            />
          </div>

          <div className="grid grid-cols-12 gap-6 items-start">
            <label className="col-span-3 font-medium mt-2 text-gray-700">Mô tả</label>
            <textarea
              {...register("description")}
              className="col-span-9 border border-gray-300 rounded-md p-3 h-24 focus:outline-none focus:ring-2 focus:ring-orange-500"
              placeholder="Nhập mô tả thêm..."
            />
          </div>

          {/* === PHẦN LỚP HỌC === */}
          <div className="pt-6 border-t border-gray-200">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-semibold text-gray-800">Lớp học</h3>
              <button
                type="button"
                onClick={addClass}
                className="bg-orange-500 text-white px-4 py-2 rounded-md hover:bg-orange-600 transition-colors"
              >
                + Thêm lớp
              </button>
            </div>

            {studentClasses.map((item, index) => (
              <div key={index} className="border border-orange-200 rounded-xl p-5 mb-4 bg-orange-50">
                <div className="grid grid-cols-12 gap-6 items-center">
                  <div className="col-span-7">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Lớp học</label>
                    <select
                      value={item.classId}
                      onChange={(e) => updateClassId(index, e.target.value)}
                      className="w-full border border-gray-300 rounded-md p-3"
                      disabled={isEditMode && !!student?.classes?.[index]} // Không cho đổi lớp đã có khi edit
                      required
                    >
                      <option value="">-- Chọn lớp --</option>
                      {classes.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Chỉ hiển thị chọn status khi Edit và là lớp đã tồn tại */}
                  {isEditMode && student?.classes?.[index] && (
                    <div className="col-span-5">
                      <label className="block text-sm font-medium text-gray-700 mb-1">Trạng thái</label>
                      <select
                        value={item.status}
                        onChange={(e) => updateClassStatus(index, e.target.value)}
                        className="w-full border border-gray-300 rounded-md p-3"
                      >
                        <option value="WAITING">WAITING</option>
                        <option value="STUDYING">STUDYING</option>
                        <option value="FINISHED">FINISHED</option>
                      </select>
                    </div>
                  )}
                </div>

                <div className="flex justify-end mt-4">
                  <button
                    type="button"
                    onClick={() => removeClass(index)}
                    className="text-red-500 hover:text-red-700 text-sm font-medium"
                  >
                    Xóa lớp này
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Submit Button */}
          <div className="flex justify-center gap-4 mt-10">
            <button
              type="button"
              onClick={() => {
                reset();
                setStudentClasses([]);
                onSuccess();
              }}
              className="bg-gray-500 hover:bg-gray-600 text-white font-medium py-3 px-8 rounded-md shadow-sm transition-colors"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={createStudentMutation.isPending || updateStudentMutation.isPending || isLoading}
              className="bg-orange-500 hover:bg-orange-600 disabled:bg-orange-400 text-white font-medium py-3 px-10 rounded-md shadow-sm transition-colors flex items-center gap-2"
            >
              {(createStudentMutation.isPending || updateStudentMutation.isPending) && (
                <Loader2 className="w-5 h-5 animate-spin" />
              )}
              {isEditMode ? "Cập nhật" : "Thêm mới"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}