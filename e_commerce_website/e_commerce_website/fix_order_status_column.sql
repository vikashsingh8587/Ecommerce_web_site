-- Fix order status column size
-- Run this SQL in your MySQL database if the error persists

USE e_commerce_work;

ALTER TABLE orders MODIFY COLUMN status VARCHAR(20) NOT NULL;



