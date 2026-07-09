import { useQuery } from "@tanstack/react-query";
import { getAllStudents } from "../../services/studentService";

export function useStudent(page = 1, size = 7) {
  return useQuery({
    queryKey: ["students", page, size],
    queryFn: () => getAllStudents(page, size),
  });
}