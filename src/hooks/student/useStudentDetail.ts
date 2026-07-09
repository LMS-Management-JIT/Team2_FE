import { useQuery } from "@tanstack/react-query";
import { getStudentDetail } from "../../services/studentService";

export function useStudentDetail(id?: string) {
  return useQuery({
    queryKey: ["student-detail", id],
    queryFn: () => getStudentDetail(id!),
    enabled: !!id,
  });
}