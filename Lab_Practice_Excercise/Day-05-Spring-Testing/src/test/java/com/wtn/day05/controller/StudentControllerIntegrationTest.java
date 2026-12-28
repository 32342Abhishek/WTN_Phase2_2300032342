package com.wtn.day05.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class StudentControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private long createStudent(String email) throws Exception {
        String body = "{\"studentName\":\"Priya Nair\",\"department\":\"ECE\",\"email\":\""
                + email + "\",\"marks\":92.0}";
        MvcResult result = mockMvc.perform(post("/students")
                        .contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.studentName").value("Priya Nair"))
                .andReturn();
        return objectMapper.readTree(result.getResponse().getContentAsString())
                .get("studentId").asLong();
    }

    @Test
    void fullCrudFlowThroughRestEndpoints() throws Exception {
        long id = createStudent("priya.flow@example.com");

        mockMvc.perform(get("/students/" + id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.marks").value(92.0));

        String updated = "{\"studentName\":\"Priya Nair\",\"department\":\"ECE\","
                + "\"email\":\"priya.flow@example.com\",\"marks\":95.0}";
        mockMvc.perform(put("/students/" + id)
                        .contentType(MediaType.APPLICATION_JSON).content(updated))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.marks").value(95.0));

        mockMvc.perform(delete("/students/" + id))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/students/" + id))
                .andExpect(status().isNotFound());
    }

    @Test
    void getAllStudentsReturnsOk() throws Exception {
        createStudent("priya.list@example.com");
        mockMvc.perform(get("/students"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray());
    }
}
