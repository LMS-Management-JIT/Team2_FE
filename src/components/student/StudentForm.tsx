import { useForm, useWatch } from "react-hook-form";
import { useEffect, useState, useMemo, useRef } from "react";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import type { StudentRequest, StudentClassRequest } from "../../services/studentService";
import { getStudentDetail } from "../../services/studentService";
import { useStudentAdmin } from "../../hooks/useStudent";
import { useClass } from "../../hooks/UseClass";
import { Loader2, ChevronDown, Check } from "lucide-react";
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { toast } from "sonner";

type StudentFormProps = {
  studentId?: string | null;
  onSuccess: () => void;
  onCancel?: () => void;  // Thêm prop này để xử lý nút Hủy
};

const studentSchema = yup.object().shape({
  fullName: yup
    .string()
    .trim()
    .required("Họ và tên là bắt buộc")
    .min(2, "Họ và tên phải có ít nhất 2 ký tự"),
  email: yup
    .string()
    .trim()
    .required("Email là bắt buộc")
    .email("Email không hợp lệ"),
  phoneNumber: yup
    .string()
    .trim()
    .required("Số điện thoại là bắt buộc")
    .matches(/^0[0-9]{9,10}$/, "Số điện thoại phải bắt đầu bằng 0 và có 10 hoặc 11 số"),
  identityNumber: yup
    .string()
    .trim()
    .required("CCCD là bắt buộc")
    .matches(/^[0-9]{12}$/, "CCCD phải đúng 12 số"),
  gender: yup
    .string()
    .required("Giới tính là bắt buộc")
    .oneOf(["Nam", "Nữ", "Khác"], "Vui lòng chọn giới tính hợp lệ"),
  dayOfBirth: yup.string().nullable().optional(),
  address: yup.string().nullable().optional(),
  issuePlace: yup.string().nullable().optional(),
  educationLevel: yup.string().nullable().optional(),
  admissionResult: yup.string().nullable().optional(),
  interviewContent: yup.string().nullable().optional(),
  description: yup.string().nullable().optional(),
  status: yup.string().optional().default("ACTIVE"),
  classes: yup.array().optional(),
});

export default function StudentForm({
  studentId,
  onSuccess,
  onCancel
}: StudentFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<StudentRequest>({
    resolver: yupResolver(studentSchema as any),
    mode: "onBlur",
    defaultValues: {
      status: "ACTIVE",
      gender: "",
      fullName: "",
      email: "",
      phoneNumber: "",
      identityNumber: "",
      educationLevel: "",
      admissionResult: "",
    },
  });

  const watchedValues = watch();

  const [dayOfBirth, setDayOfBirth] = useState<Date | null>(null);
  const [issueDate, setIssueDate] = useState<Date | null>(null);

  // Custom dropdown state
  const [openDropdownIndex, setOpenDropdownIndex] = useState<number | null>(null);
  const dropdownRefs = useRef<(HTMLDivElement | null)[]>([]);

  const studentAdmin = useStudentAdmin();
  const { classes, fetchClasses } = useClass();

  const [formLoading, setFormLoading] = useState(false);

  const [originalData, setOriginalData] = useState<StudentRequest | null>(null);
  const [originalStudentClasses, setOriginalStudentClasses] = useState<StudentClassRequest[]>([]);

  const [studentClasses, setStudentClasses] = useState<StudentClassRequest[]>([]);

  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchClasses({ size: 100 }); // Lấy nhiều lớp hơn cho dropdown trong form
  }, [fetchClasses]);

  useEffect(() => {
    if (studentId) {
      // === EDIT MODE ===
      const loadStudent = async () => {
        setFormLoading(true);
        try {
          const data = await getStudentDetail(studentId);

          const editData: StudentRequest = {
            fullName: data.fullName,
            phoneNumber: data.phoneNumber,
            email: data.email,
            dayOfBirth: data.dayOfBirth ? data.dayOfBirth.split("T")[0] : "",
            gender: data.gender,
            identityNumber: data.identityNumber,
            issueDate: data.issueDate ? data.issueDate.split("T")[0] : "",
            issuePlace: data.issuePlace || "",
            address: data.address || "",
            educationLevel: data.educationLevel || "",
            admissionResult: data.admissionResult || "",
            interviewContent: data.interviewContent || "",
            description: data.description || "",
            status: data.status || "ACTIVE",
            classes: [],
          };

          reset(editData);

          // Set date for DatePicker
          setDayOfBirth(data.dayOfBirth ? new Date(data.dayOfBirth) : null);
          setIssueDate(data.issueDate ? new Date(data.issueDate) : null);
          setOriginalData(editData);
          setOriginalStudentClasses(
            data.classes?.map((c: any) => ({
              classId: c.classId || "",
              status: c.status || "STUDYING",
            })) || []
          );

          setStudentClasses(
            data.classes?.map((c: any) => ({
              classId: c.classId || "",
              status: c.status || "STUDYING",
            })) || []
          );
        } catch (err) {
          console.error("Failed to load student for editing", err);
        } finally {
          setFormLoading(false);
        }
      };

      loadStudent();
    } else {
      // === CREATE MODE ===
      const createData: StudentRequest = {
        fullName: "",
        email: "",
        phoneNumber: "",
        identityNumber: "",
        gender: "",
        status: "ACTIVE",
        classes: [],
      };
      reset(createData);
      setDayOfBirth(null);
      setIssueDate(null);
      setOriginalData(null);
      setOriginalStudentClasses([]);
      setStudentClasses([]); // Không tự động thêm dòng lớp khi tạo mới
    }
  }, [studentId, reset]);



const onSubmit = async (data: StudentRequest) => {
  const request: StudentRequest = {
    ...data,
    classes: studentClasses.filter(c => c.classId !== ""),
    dayOfBirth: dayOfBirth ? dayOfBirth.toISOString().split('T')[0] + 'T00:00:00' : undefined,
    issueDate: issueDate ? issueDate.toISOString().split('T')[0] + 'T00:00:00' : undefined,
  };

  setIsSubmitting(true);

  try {
    if (studentId) {
      const result: any = await studentAdmin.updateStudent(studentId, request);
      if (result?.success) {
        reset();
        setStudentClasses([]);
        setOriginalStudentClasses([]);
        onSuccess();
      }
    } else {
      const result: any = await studentAdmin.createStudent(request);
      if (result?.success) {
        reset();
        setStudentClasses([]);
        setOriginalStudentClasses([]);
        onSuccess();
      }
    }
  } finally {
    setIsSubmitting(false);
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

  const toggleDropdown = (index: number) => {
    setOpenDropdownIndex(openDropdownIndex === index ? null : index);
  };

  const selectClass = (index: number, classId: string) => {
    const isDuplicate = studentClasses.some((cls, i) => i !== index && cls.classId === classId);

    if (isDuplicate) {
      toast.error("Lớp này đã được chọn. Không thể thêm trùng lặp.");
      return;
    }

    updateClassId(index, classId);
    setOpenDropdownIndex(null);
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (openDropdownIndex !== null) {
        const dropdown = dropdownRefs.current[openDropdownIndex];
        if (dropdown && !dropdown.contains(event.target as Node)) {
          setOpenDropdownIndex(null);
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [openDropdownIndex]);

  const isEditMode = !!studentId;

  const hasChanges = useMemo(() => {
    if (!isEditMode || !originalData) return true;

    const currentValues = {
      fullName: watchedValues.fullName?.trim() || "",
      email: watchedValues.email?.trim() || "",
      phoneNumber: watchedValues.phoneNumber?.trim() || "",
      identityNumber: watchedValues.identityNumber?.trim() || "",
      gender: watchedValues.gender || "",
      educationLevel: watchedValues.educationLevel || "",
      admissionResult: watchedValues.admissionResult || "",
      dayOfBirth: dayOfBirth ? dayOfBirth.toISOString().split('T')[0] : "",
      issueDate: issueDate ? issueDate.toISOString().split('T')[0] : "",
      address: watchedValues.address?.trim() || "",
      issuePlace: watchedValues.issuePlace?.trim() || "",
      interviewContent: watchedValues.interviewContent?.trim() || "",
      description: watchedValues.description?.trim() || "",
      status: watchedValues.status || "ACTIVE",
    };

    const originalValues = {
      fullName: originalData.fullName?.trim() || "",
      email: originalData.email?.trim() || "",
      phoneNumber: originalData.phoneNumber?.trim() || "",
      identityNumber: originalData.identityNumber?.trim() || "",
      gender: originalData.gender || "",
      educationLevel: originalData.educationLevel || "",
      admissionResult: originalData.admissionResult || "",
      dayOfBirth: originalData.dayOfBirth || "",
      issueDate: originalData.issueDate || "",
      address: originalData.address?.trim() || "",
      issuePlace: originalData.issuePlace?.trim() || "",
      interviewContent: originalData.interviewContent?.trim() || "",
      description: originalData.description?.trim() || "",
      status: originalData.status || "ACTIVE",
    };

    const formChanged = JSON.stringify(currentValues) !== JSON.stringify(originalValues);
    const classesChanged = JSON.stringify(studentClasses) !== JSON.stringify(originalStudentClasses);

    return formChanged || classesChanged;
  }, [watchedValues, originalData, studentClasses, originalStudentClasses, isEditMode]);

  if (isEditMode && formLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-orange-500 border-t-transparent mb-4"></div>
        <p className="text-gray-500 font-medium">Đang tải thông tin học viên...</p>
      </div>
    );
  }

  return (
    <div className="w-full">

      <div className="bg-white border border-orange-400 rounded-xl p-6 md:p-8 shadow-sm">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
           {/* Họ và tên + Trạng thái (chỉ hiện khi Edit) */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-start">
            <label className="sm:col-span-3 font-medium text-gray-700 pt-2">Họ và tên <span className="text-red-500">*</span></label>
            <div className="sm:col-span-4">
              <input
                {...register("fullName")}
                className={`w-full border p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 ${
                  errors.fullName ? "border-red-500" : "border-gray-300"
                }`}
                placeholder="Nhập họ và tên"
              />
              {errors.fullName && (
                <p className="mt-1 text-sm text-red-500">{errors.fullName.message}</p>
              )}
            </div>
            {isEditMode && (
              <div className="sm:col-span-5">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                  <label className="sm:col-span-4 font-medium text-gray-700">Trạng thái</label>
                  <div className="sm:col-span-8">
                    <select {...register("status")} className="w-full border border-gray-300 rounded-md p-3">
                      <option value="ACTIVE">Hoạt động</option>
                      <option value="INACTIVE">Không hoạt động</option>
                    </select>
                  </div>
                </div>
              </div>
            )}
          </div>


          {/* Email + SĐT */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-start">
            <label className="sm:col-span-3 font-medium text-gray-700 pt-2">Email <span className="text-red-500">*</span></label>
            <div className="sm:col-span-4">
              <input
                {...register("email")}
                type="email"
                className={`w-full border p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 ${
                  errors.email ? "border-red-500" : "border-gray-300"
                }`}
                placeholder="example@email.com"
              />
              {errors.email && (
                <p className="mt-1 text-sm text-red-500">{errors.email.message}</p>
              )}
            </div>

            <label className="sm:col-span-2 font-medium text-gray-700 pt-2">Số điện thoại <span className="text-red-500">*</span></label>
            <div className="sm:col-span-3">
              <input
                {...register("phoneNumber")}
                className={`w-full border p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 ${
                  errors.phoneNumber ? "border-red-500" : "border-gray-300"
                }`}
                placeholder="0912345678"
              />
              {errors.phoneNumber && (
                <p className="mt-1 text-sm text-red-500">{errors.phoneNumber.message}</p>
              )}
            </div>
          </div>

          {/* Ngày sinh + Giới tính */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-start">
            <label className="sm:col-span-3 font-medium text-gray-700 pt-2">Ngày sinh</label>
            <div className="sm:col-span-4">
              <DatePicker
                selected={dayOfBirth}
                onChange={(date: Date | null) => {
                  setDayOfBirth(date);
                  setValue("dayOfBirth", date ? date.toISOString().split('T')[0] : "");
                }}
                dateFormat="dd/MM/yyyy"
                className="w-full border border-gray-300 rounded-md p-3 focus:outline-none focus:ring-2 focus:ring-orange-500"
                placeholderText="dd/MM/yyyy"
                isClearable
                showYearDropdown
                scrollableYearDropdown
                yearDropdownItemNumber={100}
              />
            </div>

            <label className="sm:col-span-2 font-medium text-gray-700 pt-2">Giới tính <span className="text-red-500">*</span></label>
            <div className="sm:col-span-3">
              <select
                {...register("gender")}
                className={`w-full border p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 ${
                  errors.gender ? "border-red-500" : "border-gray-300"
                }`}
              >
                <option value="">Chọn giới tính</option>
                <option value="Nam">Nam</option>
                <option value="Nữ">Nữ</option>
                <option value="Khác">Khác</option>
              </select>
              {errors.gender && (
                <p className="mt-1 text-sm text-red-500">{errors.gender.message}</p>
              )}
            </div>
          </div>

          {/* CCCD + Ngày cấp */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-start">
            <label className="sm:col-span-3 font-medium text-gray-700 pt-2">CCCD/CMND <span className="text-red-500">*</span></label>
            <div className="sm:col-span-4">
              <input
                {...register("identityNumber")}
                className={`w-full border p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 ${
                  errors.identityNumber ? "border-red-500" : "border-gray-300"
                }`}
                placeholder="012345678901"
                maxLength={12}
              />
              {errors.identityNumber && (
                <p className="mt-1 text-sm text-red-500">{errors.identityNumber.message}</p>
              )}
            </div>

            <label className="sm:col-span-2 font-medium text-gray-700 pt-2">Ngày cấp</label>
            <div className="sm:col-span-3">
              <DatePicker
                selected={issueDate}
                onChange={(date: Date | null) => {
                  setIssueDate(date);
                  setValue("issueDate", date ? date.toISOString().split('T')[0] : "");
                }}
                dateFormat="dd/MM/yyyy"
                className="w-full border border-gray-300 rounded-md p-3 focus:outline-none focus:ring-2 focus:ring-orange-500"
                placeholderText="dd/MM/yyyy"
                isClearable
                showYearDropdown
                scrollableYearDropdown
                yearDropdownItemNumber={100}
              />
            </div>
          </div>

          {/* Nơi cấp + Địa chỉ */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-start">
            <label className="sm:col-span-3 font-medium text-gray-700 pt-2">Nơi cấp</label>
            <input {...register("issuePlace")} className="sm:col-span-9 border border-gray-300 rounded-md p-3 w-full" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-start">
            <label className="sm:col-span-3 font-medium text-gray-700 pt-2">Địa chỉ</label>
            <input {...register("address")} className="sm:col-span-9 border border-gray-300 rounded-md p-3 w-full" />
          </div>

          {/* Trình độ + Kết quả */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-start">
            <label className="sm:col-span-3 font-medium text-gray-700 pt-2">Trình độ học vấn</label>
            <div className="sm:col-span-4">
              <select
                {...register("educationLevel")}
                className="w-full border border-gray-300 rounded-md p-3 focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                <option value="">-- Chọn trình độ --</option>
                <option value="THPT">THPT</option>
                <option value="Đại học / Cao đẳng">Đại học / Cao đẳng</option>
                <option value="Đã tốt nghiệp">Đã tốt nghiệp</option>
              </select>
            </div>

            <label className="sm:col-span-2 font-medium text-gray-700 pt-2">Kết quả phỏng vấn</label>
            <div className="sm:col-span-3">
              <select
                {...register("admissionResult")}
                className="w-full border border-gray-300 rounded-md p-3 focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                <option value="">-- Chọn kết quả --</option>
                <option value="Đậu">Đậu</option>
                <option value="Trượt">Trượt</option>
              </select>
            </div>
          </div>

          {/* Phỏng vấn + Mô tả */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-start">
            <label className="sm:col-span-3 font-medium pt-2 text-gray-700">Nội dung phỏng vấn</label>
            <textarea
              {...register("interviewContent")}
              className="sm:col-span-9 border border-gray-300 rounded-md p-3 h-24 focus:outline-none focus:ring-2 focus:ring-orange-500 w-full"
              placeholder="Nhập nội dung phỏng vấn..."
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-start">
            <label className="sm:col-span-3 font-medium pt-2 text-gray-700">Mô tả</label>
            <textarea
              {...register("description")}
              className="sm:col-span-9 border border-gray-300 rounded-md p-3 h-24 focus:outline-none focus:ring-2 focus:ring-orange-500 w-full"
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

            {studentClasses.map((item, index) => {
              const isOriginalClass = isEditMode && !!item.classId &&
                originalStudentClasses.some(oc => oc.classId === item.classId);

              return (
              <div key={index} className="border border-orange-200 rounded-xl p-5 mb-4 bg-white">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-start">
                   <div className="sm:col-span-7">
                     <label className="block text-sm font-medium text-gray-700 mb-1">Lớp học</label>
                     <div className="relative" ref={(el) => { dropdownRefs.current[index] = el; }}>
                       <button
                         type="button"
                         onClick={() => toggleDropdown(index)}
                         disabled={isOriginalClass}
                         className="w-full border border-gray-300 rounded-md p-3 text-left flex items-center justify-between bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-orange-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                       >
                         <span className={item.classId ? "text-gray-900" : "text-gray-400"}>
                           {item.classId 
                             ? classes.find(c => c.id === item.classId)?.name || "-- Chọn lớp --"
                             : "-- Chọn lớp --"}
                         </span>
                         <ChevronDown className={`w-4 h-4 transition-transform ${openDropdownIndex === index ? 'rotate-180' : ''}`} />
                       </button>

                       {openDropdownIndex === index && (
                         <div className="absolute z-50 mt-1 w-full bg-white border border-gray-300 rounded-md shadow-lg max-h-[280px] overflow-auto py-1">
                           {classes.map((c) => (
                             <div
                               key={c.id}
                               onClick={() => selectClass(index, c.id)}
                               className={`px-4 py-2.5 hover:bg-orange-50 cursor-pointer flex items-center gap-2 ${
                                 item.classId === c.id ? 'bg-orange-50 text-orange-600' : 'text-gray-700'
                               }`}
                             >
                               {item.classId === c.id && <Check className="w-4 h-4" />}
                               <span>{c.name}</span>
                             </div>
                           ))}
                           {classes.length === 0 && (
                             <div className="px-4 py-3 text-gray-500 text-sm">Không có lớp học nào</div>
                           )}
                         </div>
                       )}
                     </div>
                   </div>


                   {/* Chỉ hiển thị chọn status khi Edit và là lớp đã tồn tại */}
                   {isOriginalClass && (
                     <div className="sm:col-span-5">
                       <label className="block text-sm font-medium text-gray-700 mb-1">Trạng thái</label>
                       <select
                         value={item.status}
                         onChange={(e) => updateClassStatus(index, e.target.value)}
                         className="w-full border border-gray-300 rounded-md p-3"
                       >
                         <option value="WAITING">Tạm dừng</option>
                         <option value="STUDYING">Đang học</option>
                         <option value="FINISHED">Đã hoàn thành</option>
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
              );
            })}
          </div>

          {/* Submit Button */}
          <div className="flex justify-center gap-4 mt-10">
            <button
              type="button"
              onClick={() => {
                reset();
                setStudentClasses(originalStudentClasses || []);
                onCancel?.();  // Chỉ đóng modal, không gọi onSuccess (không reload table)
              }}
              className="bg-gray-500 hover:bg-gray-600 text-white font-medium py-3 px-8 rounded-md shadow-sm transition-colors"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={
                isSubmitting ||
                formLoading ||
                (isEditMode && !hasChanges)
              }
              className="bg-orange-500 hover:bg-orange-600 disabled:bg-orange-400 text-white font-medium py-3 px-10 rounded-md shadow-sm transition-colors flex items-center gap-2"
            >
              {isSubmitting && (
                <Loader2 className="w-5 h-5 animate-spin" />
              )}
              {isSubmitting
                ? (isEditMode ? "Đang cập nhật..." : "Đang thêm mới...")
                : (isEditMode ? "Cập nhật" : "Thêm mới")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}