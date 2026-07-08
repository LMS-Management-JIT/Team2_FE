import { useQuery } from "@tanstack/react-query";
import { getAllStudents } from "../../services/studentService";

export function useStudent() {
  return useQuery({
    queryKey: ["students"],
    queryFn: getAllStudents,
  });
}