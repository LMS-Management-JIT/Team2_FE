import { useForm } from "react-hook-form";
import { useEffect } from "react";
import type { StudentRequest, StudentResponse } from "../../services/studentService";
import { useCreateStudent } from "../../hooks/student/useCreateStudent";
import { useUpdateStudent } from "../../hooks/student/useUpdateStudent";

    type StudentFormProps = {
    student?: StudentResponse | null;
    onSuccess: () => void;
    };



    export default function StudentForm({
    onSuccess,
    student,
    }: 

    StudentFormProps) {
    const {
        register,
        handleSubmit,
        reset,
    } = useForm<StudentRequest>();

  const createStudentMutation = useCreateStudent();
  const updateStudentMutation = useUpdateStudent();

    useEffect(() => {
    if (student) {
        reset({
        email: student.email,
        fullName: student.fullName,
        phoneNumber: student.phoneNumber,
        gender: student.gender,
        address: student.address,
        identityNumber: student.identityNumber,
        educationLevel: student.educationLevel,
        admissionResult: student.admissionResult,

        status: student.status,
        classes: [],

        dayOfBirth: student.dayOfBirth
            ? student.dayOfBirth.split("T")[0]
            : "",

        issueDate: student.issueDate
            ? student.issueDate.split("T")[0]
            : "",
        });
    } else {
        reset();
    }
    }, [student, reset]);


    const onSubmit = (data: StudentRequest) => {
    const request = {
    ...data,
    dayOfBirth: data.dayOfBirth
        ? `${data.dayOfBirth}T00:00:00`
        : undefined,

    issueDate: data.issueDate
        ? `${data.issueDate}T00:00:00`
        : undefined,
    };

    if (student) {
    updateStudentMutation.mutate(
        {
        id: student.id,
        student: request,
        },
        {
        onSuccess: () => {
            reset();
            onSuccess();
        },
        }
    );
    } else {
    createStudentMutation.mutate(request, {
        onSuccess: () => {
        reset();
        onSuccess();
        },
    });
    }
    };

  const inputClass =
    "flex-1 rounded-lg border-2 border-orange-500 px-3 py-2 outline-none focus:ring-2 focus:ring-orange-200";

  const labelClass = "w-36 font-medium";

  

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

      <div className="grid grid-cols-2 gap-6">
        {/* Họ và tên */}
        <div className="flex items-center gap-4">
          <label className={labelClass}>Họ và tên</label>
          <input
            {...register("fullName")}
            className={inputClass}
          />
        </div>
        {/* Trạng thái học viên */}
        <div className="flex items-center gap-4">
          <label className="w-20 font-medium">Trạng thái</label>

          <select
            {...register("status")}
            className={inputClass}
            defaultValue="ACTIVE"
          >
            <option value="ACTIVE">ACTIVE</option>
            <option value="INACTIVE">INACTIVE</option>
          </select>
        </div>
      </div>

      {/* SĐT - Email */}
      <div className="grid grid-cols-2 gap-6">
        <div className="flex items-center gap-4">
          <label className={labelClass}>Số điện thoại</label>
          <input
            {...register("phoneNumber")}
            className={inputClass}
          />
        </div>

        <div className="flex items-center gap-4">
          <label className="w-20 font-medium">Email</label>
          <input
            {...register("email")}
            className={inputClass}
          />
        </div>
      </div>

        {/* Ngày sinh - Giới tính */}
        <div className="grid grid-cols-2 gap-6">
        <div className="flex items-center gap-4">
            <label className={labelClass}>Ngày sinh</label>
            <input
            type="date"
            {...register("dayOfBirth")}
            className={inputClass}
            />
        </div>

        <div className="flex items-center gap-4">
            <label className="w-20 font-medium">Giới tính</label>

            <select
            {...register("gender")}
            className={inputClass}
            defaultValue=""
            >
            <option value="" disabled>
                -- Chọn giới tính --
            </option>
            <option value="Nam">Nam</option>
            <option value="Nữ">Nữ</option>
            <option value="Khác">Khác</option>
            </select>
        </div>
        </div>

      {/* CCCD - Ngày cấp */}
      <div className="grid grid-cols-2 gap-6">
        <div className="flex items-center gap-4">
          <label className={labelClass}>Số CMND/CCCD</label>
          <input
            {...register("identityNumber")}
            className={inputClass}
          />
        </div>

        <div className="flex items-center gap-4">
          <label className="w-20 font-medium">Ngày cấp</label>
          <input
            type="date"
            {...register("issueDate")}
            className={inputClass}
          />
        </div>
      </div>

      {/* Nơi cấp */}
      <div className="flex items-center gap-4">
        <label className={labelClass}>Nơi cấp</label>
        <input
          {...register("issuePlace")}
          className={inputClass}
        />
      </div>

      {/* Địa chỉ */}
      <div className="flex items-center gap-4">
        <label className={labelClass}>Địa chỉ</label>
        <input
          {...register("address")}
          className={inputClass}
        />
      </div>

      {/* Trình độ - Kết quả */}
      <div className="grid grid-cols-2 gap-6">
        <div className="flex items-center gap-4">
          <label className={labelClass}>Trình độ học vấn</label>
          <input
            {...register("educationLevel")}
            className={inputClass}
          />
        </div>

        <div className="flex items-center gap-4">
          <label className="w-28 font-medium">Kết quả</label>
          <input
            {...register("admissionResult")}
            className={inputClass}
          />
        </div>
      </div>

      {/* Nội dung phỏng vấn */}
      <div className="flex items-start gap-4">
        <label className={`${labelClass} pt-2`}>
          Nội dung phỏng vấn
        </label>

        <textarea
          rows={3}
          {...register("interviewContent")}
          className={inputClass}
        />
      </div>

      {/* Mô tả */}
      <div className="flex items-start gap-4">
        <label className={`${labelClass} pt-2`}>
          Mô tả
        </label>

        <textarea
          rows={5}
          {...register("description")}
          className={inputClass}
        />
      </div>

      {/* Button */}
      <div className="flex justify-end gap-4">
        <button
        type="button"
        onClick={() => {
            reset();
            onSuccess();
        }}
        className="rounded-lg bg-red-500 px-5 py-2 text-white transition hover:bg-red-600"
        >
        Hủy
        </button>

        <button
            type="submit"
            disabled={
            createStudentMutation.isPending ||
            updateStudentMutation.isPending
            }
            className="rounded-lg bg-orange-500 px-5 py-2 text-white hover:bg-orange-600 disabled:opacity-50"
        >
            {student
            ? updateStudentMutation.isPending
                ? "Đang cập nhật..."
                : "Cập nhật"
            : createStudentMutation.isPending
                ? "Đang thêm..."
                : "Thêm"}
        </button>
      </div>
    </form>
  );
}