package com.spencer.billing.service;

import com.spencer.billing.dto.BillRequest;
import com.spencer.billing.model.Bill;
import com.spencer.billing.model.BillItem;
import com.spencer.billing.model.Product;
import com.spencer.billing.repository.BillRepository;
import com.spencer.billing.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.math.BigDecimal;
import java.math.RoundingMode;

/**
 * Builds bills: looks up products, computes tax/totals and decrements stock.
 */
@Service
public class BillService {

    private static final BigDecimal HUNDRED = new BigDecimal("100");

    private final ProductRepository productRepository;
    private final BillRepository billRepository;

    public BillService(ProductRepository productRepository, BillRepository billRepository) {
        this.productRepository = productRepository;
        this.billRepository = billRepository;
    }

    @Transactional
    public Bill createBill(BillRequest request) {
        Bill bill = new Bill();
        bill.setCustomerName(request.getCustomerName());
        bill.setPaymentMethod(request.getPaymentMethod());

        BigDecimal subtotal = BigDecimal.ZERO;
        BigDecimal taxTotal = BigDecimal.ZERO;

        for (BillRequest.Line line : request.getItems()) {
            if (line.getQuantity() <= 0) {
                continue;
            }
            Product product = productRepository.findById(line.getProductId())
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.BAD_REQUEST, "Product not found: " + line.getProductId()));

            if (product.getStock() < line.getQuantity()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Not enough stock for " + product.getName()
                                + " (have " + product.getStock() + ", need " + line.getQuantity() + ")");
            }

            BigDecimal qty = BigDecimal.valueOf(line.getQuantity());
            BigDecimal lineTotal = product.getPrice().multiply(qty).setScale(2, RoundingMode.HALF_UP);
            BigDecimal lineTax = lineTotal.multiply(product.getTaxRate())
                    .divide(HUNDRED, 2, RoundingMode.HALF_UP);

            BillItem item = new BillItem();
            item.setProductId(product.getId());
            item.setProductName(product.getName());
            item.setUnitPrice(product.getPrice());
            item.setQuantity(line.getQuantity());
            item.setLineTotal(lineTotal);
            bill.addItem(item);

            subtotal = subtotal.add(lineTotal);
            taxTotal = taxTotal.add(lineTax);

            product.setStock(product.getStock() - line.getQuantity());
            productRepository.save(product);
        }

        BigDecimal discount = request.getDiscount() == null ? BigDecimal.ZERO : request.getDiscount();
        BigDecimal grandTotal = subtotal.add(taxTotal).subtract(discount).setScale(2, RoundingMode.HALF_UP);
        if (grandTotal.compareTo(BigDecimal.ZERO) < 0) {
            grandTotal = BigDecimal.ZERO;
        }

        bill.setSubtotal(subtotal.setScale(2, RoundingMode.HALF_UP));
        bill.setTaxTotal(taxTotal.setScale(2, RoundingMode.HALF_UP));
        bill.setDiscount(discount.setScale(2, RoundingMode.HALF_UP));
        bill.setGrandTotal(grandTotal);

        return billRepository.save(bill);
    }
}
