// untuk datamember di c#
export interface Product {
    id: number;
    name: string;
    category: string;
    buyPrice: number;
    sellPrice: number;
    stock: number;
    imageUrl?: string;
    soldCount: number;
}
export interface CartItem {
    product: Product;
    qty: number;
    subtotal: number;
}

export interface Customer {
    id?: number;
    name: string;
    phone: string;
    address: string;
}
export interface TransactionItem {
    productId: number;
    productName: string;
    category: string;
    buyPrice: number;
    sellPrice: number;
    qty: number;
    subtotal: number;
}

// model nested JSON: 1 transakssi memiliki 1 object customer dan array itemsss
export interface Transaction {
    id: string;
    date: string;
    customer: Customer;
    items: TransactionItem[];
    totalAmount: number;
    totalProfit: number;
}

export interface Branch {
    id: number;
    name: string;
    address: string;
    openHours: string;
    phone: string;
    lat: number;
    lon: number;
}