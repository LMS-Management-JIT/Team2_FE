import { useQuery } from "@tanstack/react-query";
import { getAllStudents } from "../../services/studentService";

export function useStudent(
    page = 1,
    size = 20,
    keyword = "",
    classId = "",
    status = ""
) {

    return useQuery({

        queryKey: [
            "students",
            page,
            size,
            keyword,
            classId,
            status
        ],

        queryFn: () =>
            getAllStudents(
                page,
                size,
                keyword,
                classId,
                status
            ),
    });
}