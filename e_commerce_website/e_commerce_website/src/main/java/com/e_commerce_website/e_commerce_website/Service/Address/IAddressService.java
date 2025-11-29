package com.e_commerce_website.e_commerce_website.Service.Address;

import com.e_commerce_website.e_commerce_website.Dto.AddAddressDTO;
import com.e_commerce_website.e_commerce_website.Dto.Response.AddressResponse;
import com.e_commerce_website.e_commerce_website.Dto.UpdateAddressDTO;

import java.util.List;

/**
 * IAddressService
 * Service interface for Address operations.
 */
public interface IAddressService {
    AddressResponse addAddress(AddAddressDTO addAddressDTO);
    AddressResponse updateAddress(Long addressId, UpdateAddressDTO updateAddressDTO);
    void deleteAddress(Long addressId);
    AddressResponse getAddressById(Long addressId);
    List<AddressResponse> getAllAddresses();
    AddressResponse setDefaultAddress(Long addressId);
}



