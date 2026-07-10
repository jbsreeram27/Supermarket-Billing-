export interface Product {
  id: number;
  name: string;
  category: string;
  barcode: string;
  price: number;
  taxRate: number;
  stock: number;
}

export interface BillItem {
  id: number;
  productId: number;
  productName: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface Bill {
  id: number;
  createdAt: string;
  customerName: string | null;
  paymentMethod: string;
  subtotal: number;
  taxTotal: number;
  discount: number;
  grandTotal: number;
  items: BillItem[];
}

export interface CartLine {
  product: Product;
  quantity: number;
}
