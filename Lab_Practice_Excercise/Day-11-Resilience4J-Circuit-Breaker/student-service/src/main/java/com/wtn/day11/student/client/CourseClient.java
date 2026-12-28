package com.wtn.day11.student.client;

import com.wtn.day11.student.dto.CourseResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "course-service")
public interface CourseClient {

    @GetMapping("/courses/{id}")
    CourseResponse getCourseById(@PathVariable("id") Long id);

    /** Hits the deliberately failing endpoint on Course Service. */
    @GetMapping("/courses/simulate-failure")
    String simulateFailure();
}
