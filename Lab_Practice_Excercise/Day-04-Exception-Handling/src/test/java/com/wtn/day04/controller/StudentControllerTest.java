package com.wtn.day04.controller;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class StudentControllerTest {

    @Autowired
    private MockMvc mockMvc;

    private String studentJson(String email, double marks) {
        return "{\"studentName\":\"Aarav Sharma\",\"department\":\"CSE\",\"email\":\""
                + email + "\",\"marks\":" + marks + "}";
    }

    @Test
    void createValidStudentReturns201() throws Exception {
        mockMvc.perform(post("/students").contentType(MediaType.APPLICATION_JSON)
                        .content(studentJson("aarav@example.com", 88.5)))
                .andExpect(status().isCreated());
    }

    @Test
    void duplicateEmailReturns409() throws Exception {
        mockMvc.perform(post("/students").contentType(MediaType.APPLICATION_JSON)
                .content(studentJson("dup@example.com", 70.0)));
        mockMvc.perform(post("/students").contentType(MediaType.APPLICATION_JSON)
                        .content(studentJson("dup@example.com", 71.0)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.error").value("Conflict"));
    }

    @Test
    void invalidMarksAndEmailReturn400WithFieldErrors() throws Exception {
        String bad = "{\"studentName\":\"\",\"department\":\"CSE\","
                + "\"email\":\"not-an-email\",\"marks\":150}";
        mockMvc.perform(post("/students").contentType(MediaType.APPLICATION_JSON).content(bad))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.studentName").exists())
                .andExpect(jsonPath("$.fieldErrors.email").exists())
                .andExpect(jsonPath("$.fieldErrors.marks").exists());
    }

    @Test
    void unknownIdReturns404ApiError() throws Exception {
        mockMvc.perform(get("/students/9999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Student not found with id: 9999"));
    }
}
