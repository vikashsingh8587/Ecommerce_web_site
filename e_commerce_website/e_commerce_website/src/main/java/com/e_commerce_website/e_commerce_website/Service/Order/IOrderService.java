package com.e_commerce_website.e_commerce_website.Service.Order;

import com.e_commerce_website.e_commerce_website.Dto.CreateOrderDTO;
import com.e_commerce_website.e_commerce_website.Dto.CreatePaymentDTO;
import com.e_commerce_website.e_commerce_website.Dto.Response.CheckoutSummaryResponse;
import com.e_commerce_website.e_commerce_website.Dto.Response.OrderResponse;

import java.util.List;

/**
 * IOrderService
 * Service interface for Order operations.
 */
public interface IOrderService {
    CheckoutSummaryResponse getCheckoutSummary();
    OrderResponse createOrder(CreateOrderDTO createOrderDTO);
    OrderResponse processPayment(Long orderId, CreatePaymentDTO createPaymentDTO);
    OrderResponse getOrderById(Long orderId);
    List<OrderResponse> getAllOrders();
    OrderResponse cancelOrder(Long orderId);
}



