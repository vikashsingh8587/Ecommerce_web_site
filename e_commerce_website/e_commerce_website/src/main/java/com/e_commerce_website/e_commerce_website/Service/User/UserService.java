package com.e_commerce_website.e_commerce_website.Service.User;

import com.e_commerce_website.e_commerce_website.Dto.AddUserDTO;
import com.e_commerce_website.e_commerce_website.Dto.Response.UserResponse;
import com.e_commerce_website.e_commerce_website.Dto.UpdateUserDTO;
import com.e_commerce_website.e_commerce_website.Exception.UserAlreadyExistsException;
import com.e_commerce_website.e_commerce_website.Exception.UserNotFoundException;
import com.e_commerce_website.e_commerce_website.Model.Cart;
import com.e_commerce_website.e_commerce_website.Model.User;
import com.e_commerce_website.e_commerce_website.Model.Wishlist;
import com.e_commerce_website.e_commerce_website.Repository.CartRepository;
import com.e_commerce_website.e_commerce_website.Repository.UserRepository;
import com.e_commerce_website.e_commerce_website.Repository.WishlistRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

/**
 * UserService
 * Service implementation for User operations with caching.
 */
@Service
@RequiredArgsConstructor
@Transactional
public class UserService implements IUserService {

    private static final Logger log = LoggerFactory.getLogger(UserService.class);
    private final UserRepository userRepository;
    private final CartRepository cartRepository;
    private final WishlistRepository wishlistRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @CacheEvict(value = {"users", "carts", "wishlists"}, allEntries = true)
    public UserResponse createUser(AddUserDTO addUserDTO) {
        log.info("Creating user with email: {}", addUserDTO.getEmail());
        
        if (userRepository.existsByEmail(addUserDTO.getEmail())) {
            throw new UserAlreadyExistsException("User with email " + addUserDTO.getEmail() + " already exists");
        }
        
        if (userRepository.existsByUsername(addUserDTO.getUsername())) {
            throw new UserAlreadyExistsException("User with username " + addUserDTO.getUsername() + " already exists");
        }
        
        User user = new User();
        user.setEmail(addUserDTO.getEmail());
        user.setUsername(addUserDTO.getUsername());
        user.setPassword(passwordEncoder.encode(addUserDTO.getPassword())); // Hash password
        user.setFirstName(addUserDTO.getFirstName());
        user.setLastName(addUserDTO.getLastName());
        user.setPhoneNumber(addUserDTO.getPhoneNumber());
        user.setAddress(addUserDTO.getAddress());
        
        user = userRepository.save(user);
        
        // Create cart for user
        Cart cart = new Cart();
        cart.setUser(user);
        cartRepository.save(cart);
        
        // Create wishlist for user
        Wishlist wishlist = new Wishlist();
        wishlist.setUser(user);
        wishlistRepository.save(wishlist);
        
        log.info("User created successfully with ID: {}", user.getId());
        return mapToUserResponse(user);
    }

    @Override
    @Cacheable(value = "users", key = "'id:' + #id")
    public UserResponse getUserById(Long id) {
        log.info("Fetching user with ID: {}", id);
        User user = userRepository.findById(id)
            .orElseThrow(() -> new UserNotFoundException("User with ID " + id + " not found"));
        return mapToUserResponse(user);
    }

    @Override
    @Cacheable(value = "users", key = "'all'")
    public List<UserResponse> getAllUsers() {
        log.info("Fetching all users");
        return userRepository.findAll().stream()
            .map(this::mapToUserResponse)
            .collect(Collectors.toList());
    }

    @Override
    @CacheEvict(value = {"users", "carts", "wishlists"}, allEntries = true)
    public UserResponse updateUser(Long id, UpdateUserDTO updateUserDTO) {
        log.info("Updating user with ID: {}", id);
        User user = userRepository.findById(id)
            .orElseThrow(() -> new UserNotFoundException("User with ID " + id + " not found"));
        
        if (updateUserDTO.getEmail() != null && !updateUserDTO.getEmail().equals(user.getEmail())) {
            if (userRepository.existsByEmail(updateUserDTO.getEmail())) {
                throw new UserAlreadyExistsException("User with email " + updateUserDTO.getEmail() + " already exists");
            }
            user.setEmail(updateUserDTO.getEmail());
        }
        
        if (updateUserDTO.getUsername() != null && !updateUserDTO.getUsername().equals(user.getUsername())) {
            if (userRepository.existsByUsername(updateUserDTO.getUsername())) {
                throw new UserAlreadyExistsException("User with username " + updateUserDTO.getUsername() + " already exists");
            }
            user.setUsername(updateUserDTO.getUsername());
        }
        
        if (updateUserDTO.getPassword() != null) {
            user.setPassword(passwordEncoder.encode(updateUserDTO.getPassword())); // Hash password
        }
        
        if (updateUserDTO.getFirstName() != null) {
            user.setFirstName(updateUserDTO.getFirstName());
        }
        
        if (updateUserDTO.getLastName() != null) {
            user.setLastName(updateUserDTO.getLastName());
        }
        
        if (updateUserDTO.getPhoneNumber() != null) {
            user.setPhoneNumber(updateUserDTO.getPhoneNumber());
        }
        
        if (updateUserDTO.getAddress() != null) {
            user.setAddress(updateUserDTO.getAddress());
        }
        
        user = userRepository.save(user);
        return mapToUserResponse(user);
    }

    @Override
    @CacheEvict(value = {"users", "carts", "wishlists"}, allEntries = true)
    public void deleteUser(Long id) {
        log.info("Deleting user with ID: {}", id);
        User user = userRepository.findById(id)
            .orElseThrow(() -> new UserNotFoundException("User with ID " + id + " not found"));
        userRepository.delete(user);
    }

    @Override
    @Cacheable(value = "users", key = "'email:' + #email")
    public UserResponse getUserByEmail(String email) {
        log.info("Fetching user with email: {}", email);
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new UserNotFoundException("User with email " + email + " not found"));
        return mapToUserResponse(user);
    }

    @Override
    @Cacheable(value = "users", key = "'username:' + #username")
    public UserResponse getUserByUsername(String username) {
        log.info("Fetching user with username: {}", username);
        User user = userRepository.findByUsername(username)
            .orElseThrow(() -> new UserNotFoundException("User with username " + username + " not found"));
        return mapToUserResponse(user);
    }

    private UserResponse mapToUserResponse(User user) {
        UserResponse response = new UserResponse();
        response.setId(user.getId());
        response.setEmail(user.getEmail());
        response.setUsername(user.getUsername());
        response.setFirstName(user.getFirstName());
        response.setLastName(user.getLastName());
        response.setPhoneNumber(user.getPhoneNumber());
        response.setAddress(user.getAddress());
        return response;
    }
}

