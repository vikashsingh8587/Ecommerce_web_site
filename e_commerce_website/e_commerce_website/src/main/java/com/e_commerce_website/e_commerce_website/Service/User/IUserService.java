package com.e_commerce_website.e_commerce_website.Service.User;

import com.e_commerce_website.e_commerce_website.Dto.AddUserDTO;
import com.e_commerce_website.e_commerce_website.Dto.Response.UserResponse;
import com.e_commerce_website.e_commerce_website.Dto.UpdateUserDTO;

import java.util.List;

/**
 * IUserService
 * Service interface for User operations.
 */
public interface IUserService {
    UserResponse createUser(AddUserDTO addUserDTO);
    UserResponse getUserById(Long id);
    List<UserResponse> getAllUsers();
    UserResponse updateUser(Long id, UpdateUserDTO updateUserDTO);
    void deleteUser(Long id);
    UserResponse getUserByEmail(String email);
    UserResponse getUserByUsername(String username);
}



