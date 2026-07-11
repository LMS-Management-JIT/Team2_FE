import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { updateStudent } from "../../services/studentService";
import type { StudentRequest } from "../../services/studentService";

export function useUpdateStudent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      student,
    }: {
      id: string;
      student: StudentRequest;
    }) => updateStudent(id, student),

    onSuccess: () => {
      toast.success("Cập nhật thành công");

      queryClient.invalidateQueries({
        queryKey: ["students"],
      });
    },

    onError: (error: any) => {
      const message = error?.response?.data?.message || 
                     error?.message || 
                     "Cập nhật thất bại";
      toast.error(message);
    },
  });
}