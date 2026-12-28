package com.wtn.capstone.student.client;
import com.wtn.capstone.student.dto.CourseSummary;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;
/** Service-to-service call resolved through Eureka + Spring Cloud LoadBalancer. */
@FeignClient(name = "course-service", path = "/api/courses")
public interface CourseClient {
    @GetMapping("/{id}")
    CourseSummary getCourseById(@PathVariable Long id,
                                @RequestHeader("Authorization") String authorization);
}
