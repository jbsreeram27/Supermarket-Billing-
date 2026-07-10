package com.spencer.billing.config;

import com.spencer.billing.model.Product;
import com.spencer.billing.repository.ProductRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

/**
 * Seeds a starter catalogue so the app is usable immediately.
 */
@Component
public class DataSeeder implements CommandLineRunner {

    private final ProductRepository products;

    public DataSeeder(ProductRepository products) {
        this.products = products;
    }

    @Override
    public void run(String... args) {
        if (products.count() > 0) {
            return;
        }
        products.save(new Product("Amul Milk 1L", "Dairy", "8901010101011", new BigDecimal("68.00"), new BigDecimal("5"), 120));
        products.save(new Product("Brown Bread", "Bakery", "8901010101028", new BigDecimal("45.00"), new BigDecimal("5"), 60));
        products.save(new Product("Farm Eggs (12)", "Dairy", "8901010101035", new BigDecimal("84.00"), new BigDecimal("0"), 90));
        products.save(new Product("Basmati Rice 5kg", "Staples", "8901010101042", new BigDecimal("560.00"), new BigDecimal("5"), 40));
        products.save(new Product("Sunflower Oil 1L", "Staples", "8901010101059", new BigDecimal("155.00"), new BigDecimal("5"), 75));
        products.save(new Product("Tata Salt 1kg", "Staples", "8901010101066", new BigDecimal("28.00"), new BigDecimal("5"), 200));
        products.save(new Product("Colgate Toothpaste", "Personal Care", "8901010101073", new BigDecimal("99.00"), new BigDecimal("18"), 80));
        products.save(new Product("Dove Soap 100g", "Personal Care", "8901010101080", new BigDecimal("62.00"), new BigDecimal("18"), 150));
        products.save(new Product("Lays Chips", "Snacks", "8901010101097", new BigDecimal("20.00"), new BigDecimal("12"), 300));
        products.save(new Product("Coca-Cola 750ml", "Beverages", "8901010101103", new BigDecimal("40.00"), new BigDecimal("18"), 180));
        products.save(new Product("Maggi Noodles", "Snacks", "8901010101110", new BigDecimal("14.00"), new BigDecimal("12"), 250));
        products.save(new Product("Bananas (1 dozen)", "Fruits", "8901010101127", new BigDecimal("50.00"), new BigDecimal("0"), 100));
    }
}
