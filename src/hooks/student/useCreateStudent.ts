import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createStudent } from "../../services/studentService";
import { toast } from "sonner";

export function useCreateStudent() {
  const queryClient = useQueryClient();

return useMutation({
    mutationFn: createStudent,

    onSuccess: () => {

        toast.success("Thêm học viên thành công");

        queryClient.invalidateQueries({
            queryKey:["students"]
        });

    },

    onError: () => {

        toast.error("Thêm học viên thất bại");

    }

});
}