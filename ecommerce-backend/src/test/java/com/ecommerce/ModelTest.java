package com.ecommerce;

import com.ecommerce.model.User;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

import static org.junit.jupiter.api.Assertions.assertEquals;

@SpringBootTest
public class ModelTest {

    @Test
    public void testUserRole() {
        User user = new User();
        user.setId("1");
        user.setUsername("testuser");
        user.setEmail("test@example.com");
        user.setPassword("password");
        user.setRole("CUSTOMER");

        assertEquals("CUSTOMER", user.getRole());
    }
}
