package com.wtn.capstone.student.security;
import com.wtn.capstone.student.model.AppUser;
import com.wtn.capstone.student.model.Role;
import com.wtn.capstone.student.repository.AppUserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
/**
 * Seeds local demo users (admin / faculty / student) on first start.
 * Passwords come from DEMO_*_PASSWORD environment variables and are stored
 * only as BCrypt hashes. Disable with SEED_DEMO_USERS=false outside local dev.
 */
@Component
public class DataSeeder implements CommandLineRunner {
    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);
    private final AppUserRepository users;
    private final PasswordEncoder encoder;
    private final boolean seed;
    private final String adminPassword;
    private final String facultyPassword;
    private final String studentPassword;
    public DataSeeder(AppUserRepository users, PasswordEncoder encoder,
                      @Value("${app.seed-demo-users:true}") boolean seed,
                      @Value("${app.demo.admin-password}") String adminPassword,
                      @Value("${app.demo.faculty-password}") String facultyPassword,
                      @Value("${app.demo.student-password}") String studentPassword) {
        this.users = users; this.encoder = encoder; this.seed = seed;
        this.adminPassword = adminPassword; this.facultyPassword = facultyPassword;
        this.studentPassword = studentPassword;
    }
    @Override
    public void run(String... args) {
        if (!seed) return;
        seedUser("admin", adminPassword, "admin@wtn.local", Role.ADMIN);
        seedUser("faculty", facultyPassword, "faculty@wtn.local", Role.FACULTY);
        seedUser("student", studentPassword, "student@wtn.local", Role.STUDENT);
    }
    private void seedUser(String username, String password, String email, Role role) {
        if (!users.existsByUsername(username)) {
            users.save(new AppUser(username, encoder.encode(password), email, role));
            log.info("Seeded demo user '{}' with role {}", username, role);
        }
    }
}
