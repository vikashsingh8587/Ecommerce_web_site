package com.e_commerce_website.e_commerce_website.Controller;

import com.e_commerce_website.e_commerce_website.Dto.AddAddressDTO;
import com.e_commerce_website.e_commerce_website.Dto.Response.AddressResponse;
import com.e_commerce_website.e_commerce_website.Dto.UpdateAddressDTO;
import com.e_commerce_website.e_commerce_website.Service.Address.IAddressService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * AddressController
 * REST controller for Address operations.
 */
@RestController
@RequestMapping("/api/addresses")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AddressController {

    private static final Logger log = LoggerFactory.getLogger(AddressController.class);
    private final IAddressService addressService;

    /**
     * Add new address
     * POST /api/addresses
     */
    @PostMapping
    public ResponseEntity<AddressResponse> addAddress(@Valid @RequestBody AddAddressDTO addAddressDTO) {
        log.info("Adding new address");
        AddressResponse response = addressService.addAddress(addAddressDTO);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    /**
     * Update address
     * PUT /api/addresses/{addressId}
     */
    @PutMapping("/{addressId}")
    public ResponseEntity<AddressResponse> updateAddress(
            @PathVariable Long addressId,
            @Valid @RequestBody UpdateAddressDTO updateAddressDTO) {
        log.info("Updating address ID: {}", addressId);
        AddressResponse response = addressService.updateAddress(addressId, updateAddressDTO);
        return ResponseEntity.ok(response);
    }

    /**
     * Delete address
     * DELETE /api/addresses/{addressId}
     */
    @DeleteMapping("/{addressId}")
    public ResponseEntity<Void> deleteAddress(@PathVariable Long addressId) {
        log.info("Deleting address ID: {}", addressId);
        addressService.deleteAddress(addressId);
        return ResponseEntity.noContent().build();
    }

    /**
     * Get address by ID
     * GET /api/addresses/{addressId}
     */
    @GetMapping("/{addressId}")
    public ResponseEntity<AddressResponse> getAddressById(@PathVariable Long addressId) {
        log.info("Fetching address ID: {}", addressId);
        AddressResponse response = addressService.getAddressById(addressId);
        return ResponseEntity.ok(response);
    }

    /**
     * Get all addresses for current user
     * GET /api/addresses
     */
    @GetMapping
    public ResponseEntity<List<AddressResponse>> getAllAddresses() {
        log.info("Fetching all addresses");
        List<AddressResponse> responses = addressService.getAllAddresses();
        return ResponseEntity.ok(responses);
    }

    /**
     * Set default address
     * PUT /api/addresses/{addressId}/default
     */
    @PutMapping("/{addressId}/default")
    public ResponseEntity<AddressResponse> setDefaultAddress(@PathVariable Long addressId) {
        log.info("Setting default address ID: {}", addressId);
        AddressResponse response = addressService.setDefaultAddress(addressId);
        return ResponseEntity.ok(response);
    }
}



