import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { deleteStudent } from "../../services/studentService";

export function useDeleteStudent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      deletedBy,
    }: {
      id: string;
      deletedBy: string;
    }) => deleteStudent(id, deletedBy),

    onSuccess: () => {
      toast.success("Xóa học viên thành công");

      queryClient.invalidateQueries({
        queryKey: ["students"],
      });
    },

    onError: () => {
      toast.error("Xóa học viên thất bại");
    },
  });
}