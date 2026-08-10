import React, { useEffect, useState } from 'react';
import { X, Loader2, RefreshCw, CheckSquare, Send, Megaphone } from 'lucide-react';
import { getClassStudents, sendClassNotification, type ClassStudentOption } from '../../services/teacherService';
import { getSelectableAccounts, sendNotification, type AccountOption } from '../../services/notificationService';

type Mode = 'class' | 'admin';
type AdminScope = 'ALL' | 'STUDENTS' | 'TEACHERS' | 'CUSTOM';

interface SendNotificationModalProps {
  isOpen: boolean;
  mode: Mode;
  classId?: string;
  className?: string;
  defaultRoleFilter?: 'STUDENT' | 'TEACHER';
  onClose: () => void;
  onSent?: (message: string) => void;
}

const CATEGORY_OPTIONS = ['Lịch học', 'Bài tập', 'Kiểm tra', 'Khác'];
const PRIORITY_OPTIONS = ['Bình thường', 'Khẩn cấp'];

const SendNotificationModal: React.FC<SendNotificationModalProps> = ({
  isOpen, mode, classId, className, defaultRoleFilter, onClose, onSent
}) => {
  const [step, setStep] = useState<1 | 2>(1);

  // Step 1 - nội dung
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(CATEGORY_OPTIONS[0]);
  const [priority, setPriority] = useState(PRIORITY_OPTIONS[0]);
  const [content, setContent] = useState('');
  const [note, setNote] = useState('');

  // Admin only - phạm vi gửi
  const [adminScope, setAdminScope] = useState<AdminScope>('ALL');

  // Step 2 - chọn người nhận (chỉ dùng khi mode=class hoặc adminScope=CUSTOM)
  const [classStudents, setClassStudents] = useState<ClassStudentOption[]>([]);
  const [accountOptions, setAccountOptions] = useState<AccountOption[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isLoadingRecipients, setIsLoadingRecipients] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const needsPickerStep = mode === 'class' || (mode === 'admin' && adminScope === 'CUSTOM');

  useEffect(() => {
    if (!isOpen) return;
    setStep(1);
    setTitle('');
    setCategory(CATEGORY_OPTIONS[0]);
    setPriority(PRIORITY_OPTIONS[0]);
    setContent('');
    setNote('');
    setAdminScope(defaultRoleFilter === 'STUDENT' ? 'STUDENTS' : defaultRoleFilter === 'TEACHER' ? 'TEACHERS' : 'ALL');
    setSelectedIds(new Set());
    setErrorMsg('');
  }, [isOpen, defaultRoleFilter]);

  const loadRecipients = async () => {
      setIsLoadingRecipients(true);
      try {
        if (mode === 'class' && classId) {
          const data = await getClassStudents(classId);
          setClassStudents(data);
          setSelectedIds(new Set(data.map(s => s.studentId)));
        } else if (mode === 'admin' && adminScope === 'CUSTOM') {
          const data = await getSelectableAccounts(defaultRoleFilter);
          setAccountOptions(data);
          setSelectedIds(new Set(data.map(a => a.accountId)));
        }
      } catch (err) {
        console.error('Lỗi tải danh sách người nhận:', err);
      } finally {
        setIsLoadingRecipients(false);
      }
    };

  const handleNextStep = () => {
    if (!title.trim()) { setErrorMsg('Vui lòng nhập tiêu đề.'); return; }
    if (!content.trim()) { setErrorMsg('Vui lòng nhập nội dung thông báo.'); return; }
    setErrorMsg('');

    if (needsPickerStep) {
      setStep(2);
      loadRecipients();
    } else {
      handleConfirmSend([]);
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    const allIds = mode === 'class' ? classStudents.map(s => s.studentId) : accountOptions.map(a => a.accountId);
    setSelectedIds(prev => prev.size === allIds.length ? new Set() : new Set(allIds));
  };

  const handleConfirmSend = async (idsOverride?: string[]) => {
    setIsSending(true);
    setErrorMsg('');
    try {
      let resultMessage = '';

      if (mode === 'class' && classId) {
        const ids = idsOverride ?? Array.from(selectedIds);
        const allSelected = ids.length === classStudents.length;
        resultMessage = await sendClassNotification(classId, {
          title, category, priority, content, note,
          targetType: allSelected ? 'ALL' : 'CUSTOM',
          studentIds: allSelected ? undefined : ids
        });
      } else {
        const payload = adminScope === 'CUSTOM'
          ? { title, body: content, targetType: 'CUSTOM' as const, targetIds: Array.from(selectedIds) }
          : { title, body: content, targetType: adminScope };
        resultMessage = await sendNotification(payload);
      }

      onClose();
      onSent && onSent(resultMessage || 'Đã gửi thông báo thành công!');
    } catch (err: any) {
      console.error('Lỗi gửi thông báo:', err);
      setErrorMsg(err?.response?.data?.message || 'Gửi thông báo thất bại, vui lòng thử lại.');
    } finally {
      setIsSending(false);
    }
  };

  if (!isOpen) return null;

  const recipientCount = mode === 'class' ? classStudents.length : accountOptions.length;
  const allSelected = selectedIds.size === recipientCount && recipientCount > 0;

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-2 sm:p-4">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="flex justify-between items-start p-4 sm:p-5 border-b border-gray-100">
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-bold text-gray-800 flex items-center gap-2 truncate">
              <Megaphone size={18} className="text-orange-500 shrink-0" />
              <span className="truncate">
                {mode === 'class' ? `Thông báo lớp${className ? ` → ${className}` : ''}` : 'Gửi thông báo'}
              </span>
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              {step === 1 ? 'Soạn nội dung thông báo' : 'Chọn người nhận'}
            </p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1 shrink-0">
            <X size={20} />
          </button>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto flex-1">
          {errorMsg && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 text-sm rounded-md">
              {errorMsg}
            </div>
          )}

          {step === 1 && (
            <div className="flex flex-col gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tiêu đề</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Nhập tiêu đề thông báo..."
                  className="w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-1 focus:ring-orange-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phân loại</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full border border-gray-300 rounded-md p-2 bg-white focus:outline-none focus:ring-1 focus:ring-orange-500"
                  >
                    {CATEGORY_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Mức độ</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full border border-gray-300 rounded-md p-2 bg-white focus:outline-none focus:ring-1 focus:ring-orange-500"
                  >
                    {PRIORITY_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                  </select>
                </div>
              </div>

             {mode === 'admin' && (
               <div>
                 <label className="block text-sm font-medium text-gray-700 mb-1">Gửi đến</label>
                 <select
                   value={adminScope}
                   onChange={(e) => setAdminScope(e.target.value as AdminScope)}
                   className="w-full border border-gray-300 rounded-md p-2 bg-white focus:outline-none focus:ring-1 focus:ring-orange-500"
                 >
                   {!defaultRoleFilter && <option value="ALL">Toàn bộ (học sinh + giảng viên)</option>}
                   {(!defaultRoleFilter || defaultRoleFilter === 'STUDENT') && (
                     <option value="STUDENTS">Toàn bộ học sinh</option>
                   )}
                   {(!defaultRoleFilter || defaultRoleFilter === 'TEACHER') && (
                     <option value="TEACHERS">Toàn bộ giảng viên</option>
                   )}
                   <option value="CUSTOM">Tùy chọn</option>
                 </select>
               </div>
             )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nội dung thông báo</label>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  rows={4}
                  placeholder="Nhập nội dung..."
                  className="w-full border border-gray-300 rounded-md p-2 resize-y focus:outline-none focus:ring-1 focus:ring-orange-500"
                />
              </div>

              {mode === 'class' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Ghi chú</label>
                  <textarea
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    rows={2}
                    placeholder="Ghi chú thêm (không bắt buộc)..."
                    className="w-full border border-gray-300 rounded-md p-2 resize-y focus:outline-none focus:ring-1 focus:ring-orange-500"
                  />
                </div>
              )}
            </div>
          )}

          {step === 2 && (
            <div>
              <div className="flex justify-between items-center mb-3">
                <p className="text-sm text-gray-500">
                  {mode === 'class' ? 'Chọn học sinh gửi thông báo' : 'Chọn người nhận'}
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={loadRecipients}
                    className="p-2 rounded-md bg-orange-100 text-orange-600 hover:bg-orange-200 transition-colors"
                    title="Tải lại danh sách"
                  >
                    <RefreshCw size={16} />
                  </button>
                  <button
                    onClick={toggleSelectAll}
                    className="p-2 rounded-md bg-orange-100 text-orange-600 hover:bg-orange-200 transition-colors"
                    title={allSelected ? 'Bỏ chọn tất cả' : 'Chọn tất cả'}
                  >
                    <CheckSquare size={16} />
                  </button>
                </div>
              </div>

              {isLoadingRecipients ? (
                <div className="h-40 flex flex-col items-center justify-center gap-2 text-orange-500">
                  <Loader2 className="animate-spin" size={28} />
                  <span className="font-medium">Đang tải danh sách...</span>
                </div>
              ) : (
                <div className="border border-orange-100 rounded-xl overflow-hidden">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-orange-500 text-white font-medium">
                      <tr>
                        <th className="px-3 py-2 text-center w-10">STT</th>
                        <th className="px-3 py-2 text-center">Họ tên</th>
                        <th className="px-3 py-2 text-center hidden sm:table-cell">SĐT</th>
                        <th className="px-3 py-2 text-center hidden sm:table-cell">Email</th>
                        {mode === 'admin' && <th className="px-3 py-2 text-center">Vai trò</th>}
                        <th className="px-3 py-2 text-center w-16">Chọn</th>
                      </tr>
                    </thead>
                    <tbody>
                      {mode === 'class' ? (
                        classStudents.length === 0 ? (
                          <tr><td colSpan={5} className="p-6 text-center text-gray-500">Lớp chưa có học viên nào.</td></tr>
                        ) : classStudents.map((s, idx) => (
                          <tr key={s.studentId} className="border-t border-gray-100">
                            <td className="px-3 py-2 text-center text-gray-500">{idx + 1}</td>
                            <td className="px-3 py-2 text-center">{s.fullName}</td>
                            <td className="px-3 py-2 text-center hidden sm:table-cell">{s.phoneNumber}</td>
                            <td className="px-3 py-2 text-center hidden sm:table-cell">{s.email}</td>
                            <td className="px-3 py-2 text-center">
                              <input type="checkbox" checked={selectedIds.has(s.studentId)} onChange={() => toggleSelect(s.studentId)} className="w-4 h-4 accent-orange-500" />
                            </td>
                          </tr>
                        ))
                      ) : (
                        accountOptions.length === 0 ? (
                          <tr><td colSpan={6} className="p-6 text-center text-gray-500">Không có người dùng nào.</td></tr>
                        ) : accountOptions.map((a, idx) => (
                          <tr key={a.accountId} className="border-t border-gray-100">
                            <td className="px-3 py-2 text-center text-gray-500">{idx + 1}</td>
                            <td className="px-3 py-2 text-center">{a.fullName}</td>
                            <td className="px-3 py-2 text-center hidden sm:table-cell">{a.phoneNumber}</td>
                            <td className="px-3 py-2 text-center hidden sm:table-cell">{a.email}</td>
                            <td className="px-3 py-2 text-center">{a.roleName === 'STUDENT' ? 'Học sinh' : 'Giảng viên'}</td>
                            <td className="px-3 py-2 text-center">
                              <input type="checkbox" checked={selectedIds.has(a.accountId)} onChange={() => toggleSelect(a.accountId)} className="w-4 h-4 accent-orange-500" />
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="p-4 border-t border-gray-100 flex justify-end gap-2">
          {step === 2 && (
            <button
              onClick={() => setStep(1)}
              className="px-4 py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-md font-medium transition-colors"
            >
              Quay lại
            </button>
          )}
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-md font-medium transition-colors"
          >
            Hủy
          </button>
          <button
            onClick={step === 1 ? handleNextStep : () => handleConfirmSend()}
            disabled={isSending || (step === 2 && selectedIds.size === 0)}
            className="px-4 py-2 text-white bg-orange-500 hover:bg-orange-600 rounded-md font-medium transition-colors flex items-center gap-1.5 disabled:opacity-50"
          >
            {isSending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
            {step === 1 ? (needsPickerStep ? 'Tiếp tục' : 'Gửi') : 'Xác nhận'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default SendNotificationModal;