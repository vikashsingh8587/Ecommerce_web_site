package com.e_commerce_website.e_commerce_website.Repository;

import com.e_commerce_website.e_commerce_website.Model.Address;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * AddressRepository
 * Repository interface for Address entity.
 */
@Repository
public interface AddressRepository extends JpaRepository<Address, Long> {
    List<Address> findByUserId(Long userId);
    List<Address> findByUserIdAndIsDefaultTrue(Long userId);
    Optional<Address> findByIdAndUserId(Long id, Long userId);
}



