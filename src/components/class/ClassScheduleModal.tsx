import React, { useEffect, useState } from 'react';
import { X, Loader2, Calendar, Eye, UserCheck } from 'lucide-react';
import { getClassSessions } from '../../services/teacherService';

interface ClassSessionItem {
  id: string;
  title: string;
  sessionDate: string;
  startTime: string;
  endTime: string;
  status: string;
}

interface ClassScheduleModalProps {
  isOpen: boolean;
  classId: string | null;
  className?: string;
  onClose: () => void;
  onAttendance?: (session: ClassSessionItem, isAttended: boolean) => void;
  refreshTrigger?: number;
}

const ITEMS_PER_PAGE = 8;

const isSessionAttended = (status?: string) => (status || '').trim() === 'Đã điểm danh';

const getSessionStatusBadge = (status?: string) => {
  if (isSessionAttended(status)) {
    return <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700 border border-green-200 whitespace-nowrap">Đã điểm danh</span>;
  }
  return <span className="px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700 border border-gray-200 whitespace-nowrap">{status || 'Chưa điểm danh'}</span>;
};

const ClassScheduleModal: React.FC<ClassScheduleModalProps> = ({ isOpen, classId, className, onClose, onAttendance, refreshTrigger }) => {
  const [sessions, setSessions] = useState<ClassSessionItem[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen) setCurrentPage(1);
  }, [isOpen, classId]);

  useEffect(() => {
    if (!isOpen || !classId) return;

    const fetchSessions = async () => {
      setIsLoading(true);
      try {
        const data = await getClassSessions(classId, {
          page: currentPage,
          size: ITEMS_PER_PAGE
        });
        setSessions(data.items || []);
        setTotalPages(data.totalPages || 1);
      } catch (err) {
        console.error('Lỗi tải lịch trình lớp học:', err);
        setSessions([]);
      } finally {
        setIsLoading(false);
      }
    };
    fetchSessions();
  }, [isOpen, classId, currentPage, refreshTrigger]);

  if (!isOpen) return null;

  const renderAttendanceButton = (session: ClassSessionItem) => {
    const attended = isSessionAttended(session.status);
    return (
      <button
        onClick={() => onAttendance && onAttendance(session, attended)}
        className="text-orange-500 hover:text-orange-700 bg-orange-100 hover:bg-orange-200 p-1.5 rounded transition-colors inline-flex"
        title={attended ? 'Xem lại kết quả điểm danh' : 'Đi điểm danh'}
      >
        {attended ? <Eye size={16} /> : <UserCheck size={16} />}
      </button>
    );
  };

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-2 sm:p-4">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="flex justify-between items-start p-4 sm:p-5 border-b border-gray-100">
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-bold text-gray-800 flex items-center gap-2 truncate">
              <Calendar size={18} className="text-orange-500 shrink-0" />
              <span className="truncate">Lịch trình lớp {className ? `→ ${className}` : ''}</span>
            </h2>
            <p className="text-sm text-gray-500 mt-1">Danh sách các buổi học của lớp</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1 shrink-0">
            <X size={20} />
          </button>
        </div>

        <div className="p-3 sm:p-5 overflow-y-auto flex-1">
          {isLoading ? (
            <div className="h-40 flex flex-col items-center justify-center gap-2 text-orange-500">
              <Loader2 className="animate-spin" size={28} />
              <span className="font-medium">Đang tải lịch trình...</span>
            </div>
          ) : sessions.length === 0 ? (
            <div className="p-8 text-center text-gray-500 font-medium border border-orange-100 rounded-xl">
              Chưa có buổi học nào được lên lịch.
            </div>
          ) : (
            <>
              {/* ===== Desktop table (md+) ===== */}
              <div className="hidden md:block w-full border border-orange-100 rounded-xl overflow-hidden">
                <table className="w-full text-sm text-left">
                  <thead className="bg-orange-500 text-white font-medium">
                    <tr>
                      <th className="px-4 py-3 text-center w-12">STT</th>
                      <th className="px-4 py-3 text-center">Ngày</th>
                      <th className="px-4 py-3 text-center">Nội dung</th>
                      <th className="px-4 py-3 text-center">Giờ học</th>
                      <th className="px-4 py-3 text-center">Trạng thái</th>
                      <th className="px-4 py-3 text-center">Ghi nhận</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sessions.map((session, index) => {
                      const stt = (currentPage - 1) * ITEMS_PER_PAGE + index + 1;
                      return (
                        <tr key={session.id} className="border-t border-gray-100 hover:bg-orange-50 transition-colors">
                          <td className="px-4 py-3 text-center text-gray-500">{stt}</td>
                          <td className="px-4 py-3 text-center text-gray-700">{session.sessionDate}</td>
                          <td className="px-4 py-3 text-center text-gray-700">{session.title || 'Chưa cập nhật'}</td>
                          <td className="px-4 py-3 text-center text-gray-700">
                            {session.startTime && session.endTime ? `${session.startTime} - ${session.endTime}` : 'N/A'}
                          </td>
                          <td className="px-4 py-3 text-center">{getSessionStatusBadge(session.status)}</td>
                          <td className="px-4 py-3 text-center">{renderAttendanceButton(session)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* ===== Mobile cards (< md) ===== */}
              <div className="md:hidden flex flex-col gap-3">
                {sessions.map((session, index) => {
                  const stt = (currentPage - 1) * ITEMS_PER_PAGE + index + 1;
                  return (
                    <div key={session.id} className="border border-orange-100 rounded-xl p-4 shadow-sm">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <span className="text-xs text-gray-400">Buổi {stt}</span>
                          <p className="font-medium text-gray-800">{session.sessionDate}</p>
                        </div>
                        {renderAttendanceButton(session)}
                      </div>
                      <p className="text-sm text-gray-700 mb-1">
                        <span className="text-gray-400">Nội dung: </span>{session.title || 'Chưa cập nhật'}
                      </p>
                      <p className="text-sm text-gray-700 mb-2">
                        <span className="text-gray-400">Giờ học: </span>
                        {session.startTime && session.endTime ? `${session.startTime} - ${session.endTime}` : 'N/A'}
                      </p>
                      {getSessionStatusBadge(session.status)}
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-4">
              <button
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                className="px-3 py-1 rounded-md border border-gray-200 text-gray-600 disabled:opacity-40 hover:bg-gray-50"
              >
                Trước
              </button>
              <span className="text-sm text-gray-600">Trang {currentPage}/{totalPages}</span>
              <button
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                className="px-3 py-1 rounded-md border border-gray-200 text-gray-600 disabled:opacity-40 hover:bg-gray-50"
              >
                Sau
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ClassScheduleModal;