import React, { useEffect, useState } from 'react';
import { X, Loader2, Save, ClipboardCheck, Pencil } from 'lucide-react';
import { getSessionAttendance, saveSessionAttendance, type AttendanceStudentResponse } from '../../services/teacherService';

interface AttendanceModalProps {
  isOpen: boolean;
  classId: string | null;
  sessionId: string | null;
  className?: string;
  sessionDate?: string;
  readOnly?: boolean;
  onClose: () => void;
  onSaved?: () => void;
}

const STATUS_CYCLE = ['Có mặt', 'Vắng', 'Vắng phép', 'Đi trễ'];

const STATUS_STYLES: Record<string, string> = {
  'Có mặt': 'bg-green-100 text-green-700 border-green-200 hover:bg-green-200',
  'Vắng': 'bg-red-100 text-red-700 border-red-200 hover:bg-red-200',
  'Vắng phép': 'bg-blue-100 text-blue-700 border-blue-200 hover:bg-blue-200',
  'Đi trễ': 'bg-yellow-100 text-yellow-700 border-yellow-200 hover:bg-yellow-200',
};

const getNextStatus = (current: string) => {
  const idx = STATUS_CYCLE.indexOf(current);
  return STATUS_CYCLE[(idx + 1) % STATUS_CYCLE.length];
};

const normalizeStatus = (status?: string) =>
  status && STATUS_CYCLE.includes(status) ? status : STATUS_CYCLE[0];

const AttendanceModal: React.FC<AttendanceModalProps> = ({
  isOpen, classId, sessionId, className, sessionDate, readOnly = false, onClose, onSaved
}) => {
  const [rows, setRows] = useState<AttendanceStudentResponse[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  // BỔ SUNG: state riêng để quyết định form có đang ở chế độ chỉnh sửa hay không
  const [isEditing, setIsEditing] = useState(false);

  // Chế độ hiển thị thực tế: nếu buổi chưa điểm danh -> luôn editable;
  // nếu đã điểm danh (readOnly) -> chỉ editable khi người dùng bấm "Chỉnh sửa"
  const isEditable = !readOnly || isEditing;

  useEffect(() => {
    if (!isOpen || !classId || !sessionId) return;

    // Reset lại trạng thái chỉnh sửa mỗi khi mở modal cho 1 buổi khác/mở lại
    setIsEditing(false);

    const fetchAttendance = async () => {
      setIsLoading(true);
      try {
        const data = await getSessionAttendance(classId, sessionId);
        const items = (data.items || []).map(item => ({
          ...item,
          status: readOnly ? item.status : normalizeStatus(item.status)
        }));
        setRows(items);
      } catch (err) {
        console.error('Lỗi tải danh sách điểm danh:', err);
        setRows([]);
      } finally {
        setIsLoading(false);
      }
    };
    fetchAttendance();
  }, [isOpen, classId, sessionId, readOnly]);

  const handleCycleStatus = (studentId: string) => {
    if (!isEditable) return;
    setRows(prev => prev.map(r =>
      r.studentId === studentId ? { ...r, status: getNextStatus(normalizeStatus(r.status)) } : r
    ));
  };

  const handleNoteChange = (studentId: string, note: string) => {
    setRows(prev => prev.map(r => r.studentId === studentId ? { ...r, note } : r));
  };

  const handleStartEditing = () => {
    // Khi bắt đầu sửa, chuẩn hóa lại status hiện có để đảm bảo luôn hợp lệ (Có mặt/Vắng/...),
    // tránh trường hợp trạng thái cũ khác định dạng gây lỗi khi cycle
    setRows(prev => prev.map(r => ({ ...r, status: normalizeStatus(r.status) })));
    setIsEditing(true);
  };

  const handleCancelEditing = () => {
    // Hủy sửa -> tải lại dữ liệu gốc đã lưu, tránh giữ lại thay đổi dở dang
    setIsEditing(false);
    if (classId && sessionId) {
      setIsLoading(true);
      getSessionAttendance(classId, sessionId)
        .then(data => setRows(data.items || []))
        .catch(err => console.error('Lỗi tải lại danh sách điểm danh:', err))
        .finally(() => setIsLoading(false));
    }
  };

  const handleSave = async () => {
    if (!classId || !sessionId) return;
    setIsSaving(true);
    try {
      await saveSessionAttendance(
        classId,
        sessionId,
        rows.map(r => ({ studentId: r.studentId, status: normalizeStatus(r.status), note: r.note }))
      );
      setIsEditing(false);
      onSaved && onSaved();
      onClose();
    } catch (err) {
      console.error('Lỗi lưu điểm danh:', err);
    } finally {
      setIsSaving(false);
    }
  };

  if (!isOpen) return null;

  const renderStatusBadge = (row: AttendanceStudentResponse) => {
    const status = normalizeStatus(row.status);
    if (!isEditable) {
      return (
        <span className={`px-3 py-1 rounded-full text-xs font-medium border whitespace-nowrap ${STATUS_STYLES[status]}`}>
          {status}
        </span>
      );
    }
    return (
      <button
        type="button"
        onClick={() => handleCycleStatus(row.studentId)}
        className={`px-3 py-1 rounded-full text-xs font-medium border whitespace-nowrap transition-colors cursor-pointer ${STATUS_STYLES[status]}`}
        title="Bấm để đổi trạng thái"
      >
        {status}
      </button>
    );
  };

  const renderNote = (row: AttendanceStudentResponse) => {
    if (!isEditable) {
      return <p className="text-gray-600 text-sm whitespace-pre-wrap">{row.note || '-'}</p>;
    }
    return (
      <textarea
        value={row.note}
        onChange={(e) => handleNoteChange(row.studentId, e.target.value)}
        placeholder="Ghi chú..."
        rows={2}
        className="w-full border border-gray-300 rounded-md p-2 text-sm resize-y focus:outline-none focus:ring-1 focus:ring-orange-500"
      />
    );
  };

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-2 sm:p-4">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="flex justify-between items-start p-4 sm:p-5 border-b border-gray-100">
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-bold text-gray-800 flex items-center gap-2 truncate">
              <ClipboardCheck size={18} className="text-orange-500 shrink-0" />
              <span className="truncate">Điểm danh lớp {className ? `→ ${className}` : ''}</span>
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Ngày: {sessionDate || 'N/A'}
              {readOnly && !isEditing && ' · Xem lại kết quả đã lưu'}
              {readOnly && isEditing && ' · Đang chỉnh sửa kết quả đã lưu'}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* BỔ SUNG: nút Chỉnh sửa, chỉ hiện khi đang ở chế độ xem lại (readOnly, chưa bấm sửa) */}
            {readOnly && !isEditing && (
              <button
                onClick={handleStartEditing}
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-orange-600 bg-orange-50 hover:bg-orange-100 rounded-md font-medium transition-colors"
              >
                <Pencil size={14} />
                Chỉnh sửa
              </button>
            )}
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1">
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="p-3 sm:p-5 overflow-y-auto flex-1">
          {isLoading ? (
            <div className="h-40 flex flex-col items-center justify-center gap-2 text-orange-500">
              <Loader2 className="animate-spin" size={28} />
              <span className="font-medium">Đang tải danh sách...</span>
            </div>
          ) : rows.length === 0 ? (
            <div className="p-8 text-center text-gray-500 font-medium border border-orange-100 rounded-xl">
              Lớp chưa có học viên nào.
            </div>
          ) : (
            <>
              {/* ===== Desktop table (lg+) ===== */}
              <div className="hidden lg:block w-full border border-orange-100 rounded-xl overflow-hidden">
                <table className="w-full text-sm text-left table-fixed">
                  <thead className="bg-orange-500 text-white font-medium">
                    <tr>
                      <th className="px-3 py-3 text-center w-12">STT</th>
                      <th className="px-3 py-3 text-center w-40">Họ tên</th>
                      <th className="px-3 py-3 text-center w-32">SĐT</th>
                      <th className="px-3 py-3 text-center w-48">Email</th>
                      <th className="px-3 py-3 text-center w-32">Trạng thái</th>
                      <th className="px-3 py-3 text-center">Ghi chú</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row, index) => (
                      <tr key={row.studentId} className="border-t border-gray-100 hover:bg-orange-50 transition-colors align-top">
                        <td className="px-3 py-3 text-center text-gray-500">{index + 1}</td>
                        <td className="px-3 py-3 text-center text-gray-700 truncate">{row.fullName}</td>
                        <td className="px-3 py-3 text-center text-gray-700">{row.phoneNumber}</td>
                        <td className="px-3 py-3 text-center text-gray-700 truncate">{row.email}</td>
                        <td className="px-3 py-3 text-center">{renderStatusBadge(row)}</td>
                        <td className="px-3 py-3">{renderNote(row)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* ===== Card layout (< lg) ===== */}
              <div className="lg:hidden flex flex-col gap-3">
                {rows.map((row, index) => (
                  <div key={row.studentId} className="border border-orange-100 rounded-xl p-4 shadow-sm">
                    <div className="flex justify-between items-start mb-2 gap-2">
                      <div className="min-w-0">
                        <span className="text-xs text-gray-400">#{index + 1}</span>
                        <p className="font-medium text-gray-800 truncate">{row.fullName}</p>
                      </div>
                      {renderStatusBadge(row)}
                    </div>
                    <p className="text-sm text-gray-700 mb-1">
                      <span className="text-gray-400">SĐT: </span>{row.phoneNumber}
                    </p>
                    <p className="text-sm text-gray-700 mb-2 break-words">
                      <span className="text-gray-400">Email: </span>{row.email}
                    </p>
                    {renderNote(row)}
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* SỬA: footer hiện theo isEditable thay vì !readOnly, để hỗ trợ cả trường hợp đang sửa lại */}
        {isEditable && (
          <div className="p-4 border-t border-gray-100 flex justify-end gap-2">
            <button
              onClick={readOnly ? handleCancelEditing : onClose}
              className="px-4 py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-md font-medium transition-colors"
            >
              Hủy
            </button>
            <button
              onClick={handleSave}
              disabled={isSaving || rows.length === 0}
              className="px-4 py-2 text-white bg-orange-500 hover:bg-orange-600 rounded-md font-medium transition-colors flex items-center gap-1.5 disabled:opacity-50"
            >
              {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              {readOnly ? 'Cập nhật điểm danh' : 'Lưu điểm danh'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AttendanceModal;