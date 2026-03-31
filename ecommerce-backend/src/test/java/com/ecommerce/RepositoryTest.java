package com.ecommerce;

import com.ecommerce.model.Product;
import com.ecommerce.repository.ProductRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertFalse;

@SpringBootTest
public class RepositoryTest {

    @Autowired
    private ProductRepository productRepository;

    @Test
    public void testProductRepository() {
        Product product = new Product(null, "Test Product", "Description", 10.0, 5, "TestCategory");
        productRepository.save(product);

        List<Product> products = productRepository.findAll();
        assertFalse(products.isEmpty());
        
        // Clean up
        productRepository.delete(product);
    }
}
