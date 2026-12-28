package com.wtn.day09.student.client;

import com.wtn.day09.student.dto.CourseResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

/**
 * Declarative HTTP client. "course-service" is the Eureka service id;
 * Spring Cloud LoadBalancer picks a healthy instance for each call.
 */
@FeignClient(name = "course-service")
public interface CourseClient {

    @GetMapping("/courses/{id}")
    CourseResponse getCourseById(@PathVariable("id") Long id);
}
