package com.e_commerce_website.e_commerce_website.Controller;

import com.e_commerce_website.e_commerce_website.Dto.AddUserDTO;
import com.e_commerce_website.e_commerce_website.Dto.AuthResponse;
import com.e_commerce_website.e_commerce_website.Dto.LoginDTO;
import com.e_commerce_website.e_commerce_website.Exception.UserAlreadyExistsException;
import com.e_commerce_website.e_commerce_website.Model.Cart;
import com.e_commerce_website.e_commerce_website.Model.Role;
import com.e_commerce_website.e_commerce_website.Model.User;
import com.e_commerce_website.e_commerce_website.Model.Wishlist;
import com.e_commerce_website.e_commerce_website.Repository.CartRepository;
import com.e_commerce_website.e_commerce_website.Repository.UserRepository;
import com.e_commerce_website.e_commerce_website.Repository.WishlistRepository;
import com.e_commerce_website.e_commerce_website.Security.UserDetailsImpl;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

/**
 * AuthController
 * REST controller for authentication operations.
 */
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AuthController {

    private static final Logger log = LoggerFactory.getLogger(AuthController.class);
    private final UserRepository userRepository;
    private final CartRepository cartRepository;
    private final WishlistRepository wishlistRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;

    /**
     * Register a new user
     * POST /api/auth/register
     */
    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody AddUserDTO addUserDTO) {
        log.info("Registering new user with email: {}", addUserDTO.getEmail());
        
        if (userRepository.existsByEmail(addUserDTO.getEmail())) {
            throw new UserAlreadyExistsException("User with email " + addUserDTO.getEmail() + " already exists");
        }
        
        if (userRepository.existsByUsername(addUserDTO.getUsername())) {
            throw new UserAlreadyExistsException("User with username " + addUserDTO.getUsername() + " already exists");
        }
        
        User user = new User();
        user.setEmail(addUserDTO.getEmail());
        user.setUsername(addUserDTO.getUsername());
        user.setPassword(passwordEncoder.encode(addUserDTO.getPassword()));
        user.setFirstName(addUserDTO.getFirstName());
        user.setLastName(addUserDTO.getLastName());
        user.setPhoneNumber(addUserDTO.getPhoneNumber());
        user.setAddress(addUserDTO.getAddress());
        user.setRole(Role.CUSTOMER); // Default role is CUSTOMER
        
        user = userRepository.save(user);
        
        // Create cart for user
        Cart cart = new Cart();
        cart.setUser(user);
        cartRepository.save(cart);
        
        // Create wishlist for user
        Wishlist wishlist = new Wishlist();
        wishlist.setUser(user);
        wishlistRepository.save(wishlist);
        
        log.info("User registered successfully with ID: {}", user.getId());
        
        AuthResponse response = new AuthResponse();
        response.setMessage("Registration successful");
        response.setUserId(user.getId());
        response.setUsername(user.getUsername());
        response.setEmail(user.getEmail());
        response.setRole(user.getRole().name());
        response.setFirstName(user.getFirstName());
        response.setLastName(user.getLastName());
        
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    /**
     * Login user
     * POST /api/auth/login
     */
    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginDTO loginDTO, jakarta.servlet.http.HttpServletRequest request) {
        log.info("Login attempt for username: {}", loginDTO.getUsername());
        
        try {
            Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                    loginDTO.getUsername(),
                    loginDTO.getPassword()
                )
            );
            
            // Set authentication in security context
            SecurityContextHolder.getContext().setAuthentication(authentication);
            
            // Create session to persist authentication
            jakarta.servlet.http.HttpSession session = request.getSession(true);
            session.setAttribute(HttpSessionSecurityContextRepository.SPRING_SECURITY_CONTEXT_KEY, SecurityContextHolder.getContext());
            
            UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
            User user = userDetails.getUser();
            
            log.info("User logged in successfully: {} (Session ID: {})", user.getUsername(), session.getId());
            
            AuthResponse response = new AuthResponse();
            response.setMessage("Login successful");
            response.setUserId(user.getId());
            response.setUsername(user.getUsername());
            response.setEmail(user.getEmail());
            response.setRole(user.getRole().name());
            response.setFirstName(user.getFirstName());
            response.setLastName(user.getLastName());
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Login failed for username: {}", loginDTO.getUsername(), e);
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(new AuthResponse("Invalid username or password", null, null, null, null));
        }
    }

    /**
     * Get current user
     * GET /api/auth/me
     */
    @GetMapping("/me")
    public ResponseEntity<AuthResponse> getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        
        if (authentication == null || !authentication.isAuthenticated() || 
            authentication.getPrincipal().equals("anonymousUser")) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(new AuthResponse("Not authenticated", null, null, null, null));
        }
        
        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
        User user = userDetails.getUser();
        
        AuthResponse response = new AuthResponse();
        response.setMessage("User authenticated");
        response.setUserId(user.getId());
        response.setUsername(user.getUsername());
        response.setEmail(user.getEmail());
        response.setRole(user.getRole().name());
        response.setFirstName(user.getFirstName());
        response.setLastName(user.getLastName());
        
        return ResponseEntity.ok(response);
    }

    /**
     * Logout user
     * POST /api/auth/logout
     */
    @PostMapping("/logout")
    public ResponseEntity<AuthResponse> logout() {
        SecurityContextHolder.clearContext();
        log.info("User logged out");
        return ResponseEntity.ok(new AuthResponse("Logout successful", null, null, null, null));
    }
}

