package com.wtn.day07;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class MonolithIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void allFourModulesRespond() throws Exception {
        mockMvc.perform(get("/students")).andExpect(status().isOk())
                .andExpect(jsonPath("$[0].studentName").exists());
        mockMvc.perform(get("/courses")).andExpect(status().isOk())
                .andExpect(jsonPath("$[0].courseName").exists());
        mockMvc.perform(get("/marks")).andExpect(status().isOk())
                .andExpect(jsonPath("$[0].grade").exists());
        mockMvc.perform(get("/departments")).andExpect(status().isOk())
                .andExpect(jsonPath("$[0].departmentName").exists());
    }
}
