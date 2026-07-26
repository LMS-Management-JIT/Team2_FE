import { useForm, useWatch } from "react-hook-form";
import { useEffect, useState, useMemo, useRef } from "react";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import type { TeacherRequest, TeacherResponse } from "../../services/teacherService";
import { getTeacherById } from "../../services/teacherService";
import { useTeacher } from "../../hooks/useTeacher";
import { useClass } from "../../hooks/useClass";
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { Loader2, ChevronDown, Check } from "lucide-react";
import { toast } from "sonner";

type TeacherFormProps = {
  teacherId?: string | null;
  onSuccess: () => void;
  onCancel?: () => void;
};

const teacherSchema = yup.object().shape({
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
  gender: yup
    .string()
    .required("Giới tính là bắt buộc")
    .oneOf(["Nam", "Nữ", "Khác"], "Vui lòng chọn giới tính hợp lệ"),
  dayOfBirth: yup.string().nullable().optional(),
  address: yup.string().nullable().optional(),
    specialization: yup.string().nullable().optional(),
    qualification: yup.string().nullable().optional(),
    certifications: yup.string().nullable().optional(),
    classes: yup.array().optional(),
});

export default function TeacherForm({ onSuccess, onCancel, teacherId }: TeacherFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<TeacherRequest>({
    resolver: yupResolver(teacherSchema as any),
    mode: "onBlur",
    defaultValues: {
      gender: "",
      fullName: "",
      email: "",
      phoneNumber: "",
      available: true,
    },
  });

  const watchedValues = watch();

  const [openDropdownIndex, setOpenDropdownIndex] = useState<number | null>(null);
  const dropdownRefs = useRef<(HTMLDivElement | null)[]>([]);

  const { createTeacher, updateTeacher } = useTeacher();
  const { classes, fetchClasses } = useClass();

  const [formLoading, setFormLoading] = useState(false);

  const [originalData, setOriginalData] = useState<TeacherRequest | null>(null);
  const [originalTeacherClasses, setOriginalTeacherClasses] = useState<{ classId: string }[]>([]);
  const [teacherClasses, setTeacherClasses] = useState<{ classId: string }[]>([]);

  const [dayOfBirth, setDayOfBirth] = useState<Date | null>(null);
  const [available, setAvailable] = useState(true);

  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchClasses({ 
      size: 100 
    });
  }, [fetchClasses]);

  useEffect(() => {
    if (teacherId) {
      // === EDIT MODE ===
      const loadTeacher = async () => {
        setFormLoading(true);
        try {
          const data = await getTeacherById(teacherId);
          const editData: TeacherRequest = {
            fullName: data.fullName,
            phoneNumber: data.phoneNumber,
            email: data.email,
            dayOfBirth: data.dayOfBirth ? data.dayOfBirth.split("T")[0] : "",
            gender: data.gender,
            address: data.address || "",
            specialization: data.specialization || "",
            qualification: data.qualification || "",
            certifications: data.certifications || "",
            available: data.available ?? true,
            classes: [],
          };

          reset(editData);
          setDayOfBirth(data.dayOfBirth ? new Date(data.dayOfBirth) : null);
          setAvailable(data.available ?? true);
          setOriginalData(editData);
          setOriginalTeacherClasses(
            data.classes?.map((c: any) => ({
              classId: c.classId || "",
            })) || []
          );

          setTeacherClasses(
            data.classes?.map((c: any) => ({
              classId: c.classId || "",
            })) || []
          );
        } catch (err) {
          console.error("Failed to load teacher for editing", err);
        } finally {
          setFormLoading(false);
        }
      };

      loadTeacher();
    } else {
      // === CREATE MODE ===
      const createData: TeacherRequest = {
        fullName: "",
        email: "",
        phoneNumber: "",
        gender: "",
        classes: [],
      };
      reset(createData);
      setDayOfBirth(null);
      setAvailable(true);
      setOriginalData(null);
      setOriginalTeacherClasses([]);
      setTeacherClasses([]);
    }
  }, [teacherId, reset]);

const onSubmit = async (data: TeacherRequest) => {
  const request: TeacherRequest = {
    ...data,
    classes: teacherClasses.filter(c => c.classId !== ""),
    dayOfBirth: dayOfBirth ? dayOfBirth.toISOString().split('T')[0] + 'T00:00:00' : undefined,
    available: available,
  };

  setIsSubmitting(true);

  try {
    if (teacherId) {
      const result = await updateTeacher(teacherId, request);
      if (result.success) {
        reset();
        setTeacherClasses([]);
        setOriginalTeacherClasses([]);
        onSuccess();
      }
    } else {
      const result = await createTeacher(request);
      if (result.success) {
        reset();
        setTeacherClasses([]);
        setOriginalTeacherClasses([]);
        onSuccess();
      }
    }
  } finally {
    setIsSubmitting(false);
  }
};

  const addClass = () => {
    setTeacherClasses([...teacherClasses, { classId: "" }]);
  };

  const removeClass = (index: number) => {
    setTeacherClasses(teacherClasses.filter((_, i) => i !== index));
  };

  const updateClassId = (index: number, classId: string) => {
    const newClasses = [...teacherClasses];
    newClasses[index].classId = classId;
    setTeacherClasses(newClasses);
  };

  const toggleDropdown = (index: number) => {
    setOpenDropdownIndex(openDropdownIndex === index ? null : index);
  };

  const selectClass = (index: number, classId: string) => {
    // Kiểm tra lớp đã tồn tại chưa (tránh trùng lặp)
    const isDuplicate = teacherClasses.some((cls, i) => 
      i !== index && cls.classId === classId
    );

    if (isDuplicate) {
      toast.error("Lớp này đã được chọn. Không thể thêm trùng lặp.");
      return;
    }

    updateClassId(index, classId);
    setOpenDropdownIndex(null);
  };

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

  const isEditMode = !!teacherId;

  const hasChanges = useMemo(() => {
    if (!isEditMode || !originalData) return true;

    const currentValues = {
      fullName: watchedValues.fullName?.trim() || "",
      email: watchedValues.email?.trim() || "",
      phoneNumber: watchedValues.phoneNumber?.trim() || "",
      gender: watchedValues.gender || "",
      dayOfBirth: dayOfBirth ? dayOfBirth.toISOString().split('T')[0] : "",
      address: watchedValues.address?.trim() || "",
      specialization: watchedValues.specialization?.trim() || "",
      qualification: watchedValues.qualification?.trim() || "",
      certifications: watchedValues.certifications?.trim() || "",
      available: available,
    };

    const originalValues = {
      fullName: originalData.fullName?.trim() || "",
      email: originalData.email?.trim() || "",
      phoneNumber: originalData.phoneNumber?.trim() || "",
      gender: originalData.gender || "",
      dayOfBirth: originalData.dayOfBirth || "",
      address: originalData.address?.trim() || "",
      specialization: originalData.specialization?.trim() || "",
      qualification: originalData.qualification?.trim() || "",
      certifications: originalData.certifications?.trim() || "",
      available: originalData.available ?? true,
    };

    const formChanged = JSON.stringify(currentValues) !== JSON.stringify(originalValues);
    const classesChanged = JSON.stringify(teacherClasses) !== JSON.stringify(originalTeacherClasses);

    return formChanged || classesChanged;
  }, [
    watchedValues,
    originalData,
    teacherClasses,
    originalTeacherClasses,
    dayOfBirth,
    available,
    isEditMode,
  ]);

  if (isEditMode && formLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-orange-500 border-t-transparent mb-4"></div>
        <p className="text-gray-500 font-medium">Đang tải thông tin giảng viên...</p>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="bg-white border border-orange-400 rounded-xl p-6 md:p-8 shadow-sm">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">

          {/* Họ và tên + Tình trạng (chỉ hiện khi Edit) */}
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
                  <label className="sm:col-span-5 font-medium text-gray-700">Tình trạng</label>
                  <div className="sm:col-span-7">
                  <select
                    value={String(available)}
                    onChange={(e) => setAvailable(e.target.value === "true")}
                    className="w-full border border-gray-300 rounded-md p-3"
                  >
                    <option value="true">Đang giảng dạy</option>
                    <option value="false">Ngừng giảng dạy</option>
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

          {/* Địa chỉ */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-start">
            <label className="sm:col-span-3 font-medium text-gray-700 pt-2">Địa chỉ</label>
            <input {...register("address")} className="sm:col-span-9 border border-gray-300 rounded-md p-3 w-full" />
          </div>

          {/* Chuyên môn - Bằng cấp - Chứng chỉ */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-start">
            <label className="sm:col-span-3 font-medium text-gray-700 pt-2">Chuyên môn</label>
            <input {...register("specialization")} className="sm:col-span-9 border border-gray-300 rounded-md p-3 w-full" placeholder="Ví dụ: Toán học, Vật lý, Hóa học..." />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-start">
            <label className="sm:col-span-3 font-medium text-gray-700 pt-2">Bằng cấp / Học vị</label>
            <input {...register("qualification")} className="sm:col-span-9 border border-gray-300 rounded-md p-3 w-full" placeholder="Ví dụ: Thạc sĩ, Tiến sĩ, Cử nhân..." />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-start">
            <label className="sm:col-span-3 font-medium text-gray-700 pt-2">Chứng chỉ</label>
            <textarea
              {...register("certifications")}
              className="sm:col-span-9 border border-gray-300 rounded-md p-3 h-24 w-full"
              placeholder="Danh sách chứng chỉ (cách nhau bởi dấu phẩy)..."
            />
          </div>

          {/* Phần Lớp học */}
          <div className="pt-6 border-t border-gray-200">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-semibold text-gray-800">
                {isEditMode ? "Lớp đang giảng dạy" : "Thêm lớp giảng dạy"}
              </h3>
              <button
                type="button"
                onClick={addClass}
                className="bg-orange-500 text-white px-4 py-2 rounded-md hover:bg-orange-600 transition-colors"
              >
                + Thêm lớp
              </button>
            </div>

            {teacherClasses.map((item, index) => {
              const classInfo = classes.find(c => c.id === item.classId);
              const isOriginalClass = isEditMode && !!classInfo && originalTeacherClasses.some(oc => oc.classId === item.classId);

              const getStatusBadge = (status?: string) => {
                const upper = status?.toUpperCase();
                switch (upper) {
                  case 'ACTIVE':
                    return <span className="px-3 py-1 text-xs font-medium bg-green-100 text-green-700 rounded-full">Đang diễn ra</span>;
                  case 'INACTIVE':
                    return <span className="px-3 py-1 text-xs font-medium bg-gray-100 text-gray-700 rounded-full">Tạm dừng</span>;
                  case 'COMPLETED':
                    return <span className="px-3 py-1 text-xs font-medium bg-blue-100 text-blue-700 rounded-full">Hoàn thành</span>;
                  case 'CANCELLED':
                    return <span className="px-3 py-1 text-xs font-medium bg-red-100 text-red-700 rounded-full">Đã hủy</span>;
                  default:
                    return <span className="px-3 py-1 text-xs font-medium bg-gray-100 text-gray-600 rounded-full">{status || 'Không xác định'}</span>;
                }
              };

              return (
                        <div key={index} className="border border-orange-200 rounded-xl p-6 mb-4 bg-white">
                  {isOriginalClass && classInfo?.id ? (
                    // Lớp cũ - hiển thị chi tiết
                    <>
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <div className="font-semibold text-xl text-gray-800 mb-1">
                            {classInfo.name ||'Lớp không xác định'}
                          </div>
                          {classInfo.program && (
                            <div className="text-sm text-gray-500">
                              Chương trình: {classInfo.program}
                            </div>
                          )}
                        </div>
                        {getStatusBadge(classInfo.status)}
                      </div>

                      {(classInfo.startDate || classInfo.endDate) && (
                        <div className="text-sm text-gray-600 mb-4">
                          Thời gian: <span className="font-medium">
                            {classInfo.startDate} — {classInfo.endDate}
                          </span>
                        </div>
                      )}
                    </>
                  ) : (
                    // Lớp mới - có dropdown để chọn
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-start">
                      <div className="sm:col-span-9">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Lớp học</label>
                        <div className="relative" ref={(el) => { dropdownRefs.current[index] = el; }}>
                          <button
                            type="button"
                            onClick={() => toggleDropdown(index)}
                            className="w-full border border-gray-300 rounded-md p-3 text-left flex items-center justify-between bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-orange-500"
                          >
                            <span className={item.classId ? "text-gray-900" : "text-gray-400"}>
                              {item.classId 
                                ? classInfo?.name || "-- Chọn lớp --"
                                : "-- Chọn lớp --"}
                            </span>
                            <ChevronDown className={`w-4 h-4 transition-transform ${openDropdownIndex === index ? 'rotate-180' : ''}`} />
                          </button>

                          {openDropdownIndex === index && (
                            <div className="absolute z-50 mt-1 w-full bg-white border border-gray-300 rounded-md shadow-lg max-h-[280px] overflow-auto py-1">
                              {classes
                                .filter(c => c.status?.toUpperCase() === 'ACTIVE')
                                .map((c) => (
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
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex justify-end mt-4">
                    <button
                      type="button"
                      onClick={() => removeClass(index)}
                      className="text-red-500 hover:text-red-700 text-sm font-medium"
                    >
                      Xóa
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
                setTeacherClasses(originalTeacherClasses || []);
                setDayOfBirth(null);
                setAvailable(true);
                onCancel?.();                 // chỉ đóng modal, không refresh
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
                : (isEditMode ? "Cập nhật giảng viên" : "Thêm giảng viên")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
