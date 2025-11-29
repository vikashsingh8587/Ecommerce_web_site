package com.e_commerce_website.e_commerce_website.Config;

import com.e_commerce_website.e_commerce_website.Model.Cart;
import com.e_commerce_website.e_commerce_website.Model.Role;
import com.e_commerce_website.e_commerce_website.Model.User;
import com.e_commerce_website.e_commerce_website.Model.Wishlist;
import com.e_commerce_website.e_commerce_website.Repository.CartRepository;
import com.e_commerce_website.e_commerce_website.Repository.UserRepository;
import com.e_commerce_website.e_commerce_website.Repository.WishlistRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * DataInitializer
 * Initializes default admin users on application startup.
 */
@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);
    private final UserRepository userRepository;
    private final CartRepository cartRepository;
    private final WishlistRepository wishlistRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        // Create Kapil as ADMIN
        createAdminUser("Kapil", "kapil@admin.com", "kapil", "Kapil", "Pujari");
        
        // Create Diksha as ADMIN
        createAdminUser("Diksha", "diksha@admin.com", "diksha", "Diksha", null);
    }

    private void createAdminUser(String username, String email, String password, String firstName, String lastName) {
        if (!userRepository.existsByUsername(username)) {
            log.info("Creating admin user: {}", username);
            
            User user = new User();
            user.setUsername(username);
            user.setEmail(email);
            user.setPassword(passwordEncoder.encode(password));
            user.setFirstName(firstName);
            user.setLastName(lastName);
            user.setRole(Role.ADMIN);
            
            user = userRepository.save(user);
            
            // Create cart for admin
            Cart cart = new Cart();
            cart.setUser(user);
            cartRepository.save(cart);
            
            // Create wishlist for admin
            Wishlist wishlist = new Wishlist();
            wishlist.setUser(user);
            wishlistRepository.save(wishlist);
            
            log.info("Admin user created: {} (ID: {})", username, user.getId());
        } else {
            log.info("Admin user already exists: {}", username);
        }
    }
}



