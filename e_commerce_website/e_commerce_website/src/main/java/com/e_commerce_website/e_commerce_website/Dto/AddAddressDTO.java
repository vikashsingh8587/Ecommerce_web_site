package com.e_commerce_website.e_commerce_website.Dto;

import com.e_commerce_website.e_commerce_website.Model.Address;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * AddAddressDTO
 * DTO for adding a new address.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class AddAddressDTO {
    @NotBlank(message = "Full name is required")
    private String fullName;

    @NotBlank(message = "Phone number is required")
    private String phoneNumber;

    @NotBlank(message = "Address line 1 is required")
    private String addressLine1;

    private String addressLine2;

    @NotBlank(message = "City is required")
    private String city;

    @NotBlank(message = "State is required")
    private String state;

    @NotBlank(message = "Postal code is required")
    private String postalCode;

    @NotBlank(message = "Country is required")
    private String country;

    private Boolean isDefault = false;

    @NotNull(message = "Address type is required")
    private Address.AddressType addressType = Address.AddressType.SHIPPING;
}



