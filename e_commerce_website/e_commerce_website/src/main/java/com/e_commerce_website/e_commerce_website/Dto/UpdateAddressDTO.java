package com.e_commerce_website.e_commerce_website.Dto;

import com.e_commerce_website.e_commerce_website.Model.Address;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * UpdateAddressDTO
 * DTO for updating an address.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class UpdateAddressDTO {
    private String fullName;
    private String phoneNumber;
    private String addressLine1;
    private String addressLine2;
    private String city;
    private String state;
    private String postalCode;
    private String country;
    private Boolean isDefault;
    private Address.AddressType addressType;
}



