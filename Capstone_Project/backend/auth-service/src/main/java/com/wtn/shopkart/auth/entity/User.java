package com.wtn.shopkart.auth.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.LocalDateTime;

@Entity
@Table(name = "auth_users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    @Column(unique = true, nullable = false)
    private String email;

    private String password;
    private String phone;
    private String role;

    // Column defaults so rows created by the older version (before these
    // columns existed) get sensible values when Hibernate adds the columns.
    @Column(columnDefinition = "boolean default false")
    private boolean emailVerified = false;

    @Column(columnDefinition = "boolean default false")
    private boolean phoneVerified = false;

    @Column(columnDefinition = "boolean default true")
    private boolean active = true;

    private LocalDateTime createdAt = LocalDateTime.now();

    // OTP state: only the BCrypt hash of the 6-digit code is stored.
    private String otpHash;
    private String otpPurpose;
    // Channel the current OTP was sent on: "EMAIL" or "PHONE".
    private String otpChannel;
    private LocalDateTime otpExpiry;
    private int otpAttempts = 0;
    // Resend cooldown + rate limit (max 5 OTP requests per 15 minutes),
    // persisted so they survive restarts.
    private LocalDateTime otpLastSentAt;
    private LocalDateTime otpRequestWindowStart;
    private int otpRequestCount = 0;

    public User() {
    }

    public User(String name, String email, String password, String phone, String role) {
        this.name = name;
        this.email = email;
        this.password = password;
        this.phone = phone;
        this.role = role;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }
    public boolean isEmailVerified() { return emailVerified; }
    public void setEmailVerified(boolean emailVerified) { this.emailVerified = emailVerified; }
    public boolean isPhoneVerified() { return phoneVerified; }
    public void setPhoneVerified(boolean phoneVerified) { this.phoneVerified = phoneVerified; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public String getOtpHash() { return otpHash; }
    public void setOtpHash(String otpHash) { this.otpHash = otpHash; }
    public String getOtpPurpose() { return otpPurpose; }
    public void setOtpPurpose(String otpPurpose) { this.otpPurpose = otpPurpose; }
    public LocalDateTime getOtpExpiry() { return otpExpiry; }
    public void setOtpExpiry(LocalDateTime otpExpiry) { this.otpExpiry = otpExpiry; }
    public int getOtpAttempts() { return otpAttempts; }
    public void setOtpAttempts(int otpAttempts) { this.otpAttempts = otpAttempts; }
    public String getOtpChannel() { return otpChannel; }
    public void setOtpChannel(String otpChannel) { this.otpChannel = otpChannel; }
    public LocalDateTime getOtpLastSentAt() { return otpLastSentAt; }
    public void setOtpLastSentAt(LocalDateTime otpLastSentAt) { this.otpLastSentAt = otpLastSentAt; }
    public LocalDateTime getOtpRequestWindowStart() { return otpRequestWindowStart; }
    public void setOtpRequestWindowStart(LocalDateTime otpRequestWindowStart) { this.otpRequestWindowStart = otpRequestWindowStart; }
    public int getOtpRequestCount() { return otpRequestCount; }
    public void setOtpRequestCount(int otpRequestCount) { this.otpRequestCount = otpRequestCount; }
}
