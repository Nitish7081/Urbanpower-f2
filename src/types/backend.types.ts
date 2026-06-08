export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface UserResponse {
  id: number;
  fullName: string;
  email: string;
  role: string;
}

export interface LoginResponse {
  token: string;
  user: UserResponse;
}

export interface AuthResponse {
  token: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password?: string;
  phone: string;
}

export interface ServiceEntity {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProductResponseDTO {
  id: number;
  name: string;
  description: string;
  price: number;
  stockQuantity: number;
  brand: string;
  imageUrl: string;
  categoryName: string;
}

export interface CartItemResponseDTO {
  productId: number;
  productName: string;
  productPrice: number;
  quantity: number;
  subtotal: number;
}

export interface CartResponseDTO {
  cartId: number;
  userId: number;
  items: CartItemResponseDTO[];
  totalAmount: number;
}

export interface BookingResponse {
  bookingId: number;
  customerName: string;
  serviceName: string;
  bookingDate: string;
  timeSlot: string;
  address: string;
  status: string;
  partnerName: string;
}

export interface KabadiCategory {
  id: number;
  name: string;
  subtitle: string;
}

export interface KabadiSubCategory {
  id: number;
  name: string;
  pricePerKg: number;
  category: KabadiCategory;
}

export interface KabadiRequest {
  id: number;
  user: any; 
  agent: any;
  category: KabadiCategory;
  subCategory: KabadiSubCategory;
  scrapType: string;
  weight: number;
  pickupAddress: string;
  pickupDate: string;
  pickupTime: string;
  contactNumber: string;
  notes: string;
  estimatedPrice: number;
  actualWeight: number;
  finalPrice: number;
  otp: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}
