package com.wtn.capstone.student.controller;
import com.wtn.capstone.student.dto.StudentResponse;
import com.wtn.capstone.student.exception.GlobalExceptionHandler;
import com.wtn.capstone.student.exception.ResourceNotFoundException;
import com.wtn.capstone.student.service.StudentService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import java.util.List;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
@ExtendWith(MockitoExtension.class)
class StudentControllerTest {
    @Mock StudentService service;
    MockMvc mockMvc;
    @BeforeEach void setup() {
        mockMvc = MockMvcBuilders.standaloneSetup(new StudentController(service))
                .setControllerAdvice(new GlobalExceptionHandler()).build();
    }
    @Test void getAll_returnsStudents() throws Exception {
        when(service.getAllStudents()).thenReturn(List.of(
                new StudentResponse(1L, "Asha Verma", "CSE", "asha@example.com", 88.5, 1L)));
        mockMvc.perform(get("/api/students"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].studentName").value("Asha Verma"));
    }
    @Test void getById_notFound_returns404() throws Exception {
        when(service.getStudentById(99L)).thenThrow(new ResourceNotFoundException("Student not found with id: 99"));
        mockMvc.perform(get("/api/students/99")).andExpect(status().isNotFound());
    }
    @Test void create_valid_returns201() throws Exception {
        when(service.createStudent(any())).thenReturn(
                new StudentResponse(2L, "Ravi Kumar", "ECE", "ravi@example.com", 76.0, 2L));
        mockMvc.perform(post("/api/students").contentType(MediaType.APPLICATION_JSON).content(
                "{\"studentName\":\"Ravi Kumar\",\"department\":\"ECE\",\"email\":\"ravi@example.com\",\"marks\":76,\"courseId\":2}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.studentId").value(2));
    }
    @Test void create_invalidEmail_returns400() throws Exception {
        mockMvc.perform(post("/api/students").contentType(MediaType.APPLICATION_JSON).content(
                "{\"studentName\":\"Ravi Kumar\",\"department\":\"ECE\",\"email\":\"not-an-email\",\"marks\":76}"))
                .andExpect(status().isBadRequest());
    }
    @Test void delete_returns204() throws Exception {
        mockMvc.perform(delete("/api/students/1")).andExpect(status().isNoContent());
    }
}
