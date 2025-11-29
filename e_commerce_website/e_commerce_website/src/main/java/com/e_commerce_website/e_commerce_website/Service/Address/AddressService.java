package com.e_commerce_website.e_commerce_website.Service.Address;

import com.e_commerce_website.e_commerce_website.Dto.AddAddressDTO;
import com.e_commerce_website.e_commerce_website.Dto.Response.AddressResponse;
import com.e_commerce_website.e_commerce_website.Dto.UpdateAddressDTO;
import com.e_commerce_website.e_commerce_website.Exception.AddressNotFoundException;
import com.e_commerce_website.e_commerce_website.Model.Address;
import com.e_commerce_website.e_commerce_website.Model.User;
import com.e_commerce_website.e_commerce_website.Repository.AddressRepository;
import com.e_commerce_website.e_commerce_website.Security.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

/**
 * AddressService
 * Service implementation for Address operations.
 */
@Service
@RequiredArgsConstructor
@Transactional
public class AddressService implements IAddressService {

    private static final Logger log = LoggerFactory.getLogger(AddressService.class);
    private final AddressRepository addressRepository;

    private User getCurrentUser() {
        User currentUser = SecurityUtils.getCurrentUser();
        if (currentUser == null) {
            throw new AccessDeniedException("User must be authenticated to access addresses");
        }
        return currentUser;
    }

    @Override
    public AddressResponse addAddress(AddAddressDTO addAddressDTO) {
        User currentUser = getCurrentUser();
        log.info("Adding address for user ID: {}", currentUser.getId());

        Address address = new Address();
        address.setUser(currentUser);
        address.setFullName(addAddressDTO.getFullName());
        address.setPhoneNumber(addAddressDTO.getPhoneNumber());
        address.setAddressLine1(addAddressDTO.getAddressLine1());
        address.setAddressLine2(addAddressDTO.getAddressLine2());
        address.setCity(addAddressDTO.getCity());
        address.setState(addAddressDTO.getState());
        address.setPostalCode(addAddressDTO.getPostalCode());
        address.setCountry(addAddressDTO.getCountry());
        address.setIsDefault(addAddressDTO.getIsDefault() != null ? addAddressDTO.getIsDefault() : false);
        address.setAddressType(addAddressDTO.getAddressType());

        // If this is set as default, unset other default addresses
        if (address.getIsDefault()) {
            List<Address> defaultAddresses = addressRepository.findByUserIdAndIsDefaultTrue(currentUser.getId());
            defaultAddresses.forEach(addr -> addr.setIsDefault(false));
            addressRepository.saveAll(defaultAddresses);
        }

        address = addressRepository.save(address);
        log.info("Address added successfully with ID: {}", address.getId());
        return AddressResponse.fromEntity(address);
    }

    @Override
    public AddressResponse updateAddress(Long addressId, UpdateAddressDTO updateAddressDTO) {
        User currentUser = getCurrentUser();
        log.info("Updating address ID: {} for user ID: {}", addressId, currentUser.getId());

        Address address = addressRepository.findByIdAndUserId(addressId, currentUser.getId())
            .orElseThrow(() -> new AddressNotFoundException("Address with ID " + addressId + " not found"));

        if (updateAddressDTO.getFullName() != null) {
            address.setFullName(updateAddressDTO.getFullName());
        }
        if (updateAddressDTO.getPhoneNumber() != null) {
            address.setPhoneNumber(updateAddressDTO.getPhoneNumber());
        }
        if (updateAddressDTO.getAddressLine1() != null) {
            address.setAddressLine1(updateAddressDTO.getAddressLine1());
        }
        if (updateAddressDTO.getAddressLine2() != null) {
            address.setAddressLine2(updateAddressDTO.getAddressLine2());
        }
        if (updateAddressDTO.getCity() != null) {
            address.setCity(updateAddressDTO.getCity());
        }
        if (updateAddressDTO.getState() != null) {
            address.setState(updateAddressDTO.getState());
        }
        if (updateAddressDTO.getPostalCode() != null) {
            address.setPostalCode(updateAddressDTO.getPostalCode());
        }
        if (updateAddressDTO.getCountry() != null) {
            address.setCountry(updateAddressDTO.getCountry());
        }
        if (updateAddressDTO.getIsDefault() != null) {
            address.setIsDefault(updateAddressDTO.getIsDefault());
            if (address.getIsDefault()) {
                List<Address> defaultAddresses = addressRepository.findByUserIdAndIsDefaultTrue(currentUser.getId());
                defaultAddresses.stream()
                    .filter(addr -> !addr.getId().equals(addressId))
                    .forEach(addr -> addr.setIsDefault(false));
                addressRepository.saveAll(defaultAddresses);
            }
        }
        if (updateAddressDTO.getAddressType() != null) {
            address.setAddressType(updateAddressDTO.getAddressType());
        }

        address = addressRepository.save(address);
        log.info("Address updated successfully");
        return AddressResponse.fromEntity(address);
    }

    @Override
    public void deleteAddress(Long addressId) {
        User currentUser = getCurrentUser();
        log.info("Deleting address ID: {} for user ID: {}", addressId, currentUser.getId());

        Address address = addressRepository.findByIdAndUserId(addressId, currentUser.getId())
            .orElseThrow(() -> new AddressNotFoundException("Address with ID " + addressId + " not found"));

        addressRepository.delete(address);
        log.info("Address deleted successfully");
    }

    @Override
    public AddressResponse getAddressById(Long addressId) {
        User currentUser = getCurrentUser();
        log.info("Fetching address ID: {} for user ID: {}", addressId, currentUser.getId());

        Address address = addressRepository.findByIdAndUserId(addressId, currentUser.getId())
            .orElseThrow(() -> new AddressNotFoundException("Address with ID " + addressId + " not found"));

        return AddressResponse.fromEntity(address);
    }

    @Override
    public List<AddressResponse> getAllAddresses() {
        User currentUser = getCurrentUser();
        log.info("Fetching all addresses for user ID: {}", currentUser.getId());

        List<Address> addresses = addressRepository.findByUserId(currentUser.getId());
        return addresses.stream()
            .map(AddressResponse::fromEntity)
            .collect(Collectors.toList());
    }

    @Override
    public AddressResponse setDefaultAddress(Long addressId) {
        User currentUser = getCurrentUser();
        log.info("Setting default address ID: {} for user ID: {}", addressId, currentUser.getId());

        Address address = addressRepository.findByIdAndUserId(addressId, currentUser.getId())
            .orElseThrow(() -> new AddressNotFoundException("Address with ID " + addressId + " not found"));

        // Unset other default addresses
        List<Address> defaultAddresses = addressRepository.findByUserIdAndIsDefaultTrue(currentUser.getId());
        defaultAddresses.stream()
            .filter(addr -> !addr.getId().equals(addressId))
            .forEach(addr -> addr.setIsDefault(false));
        addressRepository.saveAll(defaultAddresses);

        address.setIsDefault(true);
        address = addressRepository.save(address);
        log.info("Default address set successfully");
        return AddressResponse.fromEntity(address);
    }
}



