import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "../lib/api";

export interface Product {
  id: string;
  name: string;
  price: number;
  stock_quantity: number;
  category: string;
  unit: string;
  image_url?: string;
}

export interface SaleRecord {
  id: string;
  product_id: string;
  quantity_sold: number;
  unit_price: number;
  total_amount: number;
  timestamp: string;
}

export interface Supplier {
  id: number | string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
}

export interface Alert {
  id: string;
  product_id: string;
  product_name: string;
  alert_type: "low_stock" | "critical";
  acknowledged: boolean;
  created_at: string;
}

export interface InventorySummary {
  period_days: number;
  generated_at: string;
  total_sales: number;
  total_revenue: number;
  monthly_trend: { date: string; sales: number; revenue: number }[];
  dead_products: { product_id: string; name: string; days_unsold: number; stock_quantity: number }[];
  top_products: { product_id: string; name: string; quantity_sold: number; revenue: number }[];
}

export function useInventoryInsights(periodDays = 30) {
  return useQuery<InventorySummary>({
    queryKey: ["inventoryInsights", periodDays],
    queryFn: () => apiRequest(`/analytics/inventory-insights?period_days=${periodDays}&top_k=10&dead_k=10`),
  });
}

export function useProducts(q = "", category = "", lowStock = false) {
  return useQuery<Product[]>({
    queryKey: ["products", q, category, lowStock],
    queryFn: () => {
      const params = new URLSearchParams();
      if (q) params.set("q", q);
      if (category) params.set("category", category);
      if (lowStock) params.set("low_stock", "true");
      return apiRequest(`/inventory/?${params.toString()}`);
    },
  });
}

export function useSales() {
  return useQuery<SaleRecord[]>({
    queryKey: ["sales"],
    queryFn: () => apiRequest(`/sales/`),
  });
}

export function useSuppliers() {
  return useQuery<Supplier[]>({
    queryKey: ["suppliers"],
    queryFn: () => apiRequest(`/suppliers/`),
  });
}

export function useAlerts() {
  return useQuery<Alert[]>({
    queryKey: ["alerts"],
    queryFn: () => apiRequest(`/alerts/`),
  });
}

// Just mocking reports response as it wasn't strictly typed
export function useReports() {
  return useQuery<any[]>({
    queryKey: ["reports"],
    queryFn: () => apiRequest(`/reports/summary`),
  });
}

export function useChat() {
  return useMutation<{ reply: string }, Error, { message: string }>({
    mutationFn: (data) =>
      apiRequest(`/chat/`, {
        method: "POST",
        body: JSON.stringify(data),
      }),
  });
}

export function useCurrentStaff() {
  return useQuery<any>({
    queryKey: ["currentStaff"],
    queryFn: () => apiRequest(`/settings`),
  });
}

export function useUpdateCurrentStaff() {
  const queryClient = useQueryClient();
  return useMutation<any, Error, any>({
    mutationFn: (data) => apiRequest(`/settings`, { method: "PATCH", body: JSON.stringify(data) }),
    onSuccess: () => {
      queryClient.invalidateQueries(["currentStaff"]);
      queryClient.invalidateQueries(["users"]);
    },
  });
}

export function useUsers() {
  return useQuery<any[]>({
    queryKey: ["users"],
    queryFn: () => apiRequest(`/settings/users`),
  });
}

export function useUpdateUser() {
  const queryClient = useQueryClient();
  return useMutation<any, Error, { id: number; data: any }>({
    mutationFn: ({ id, data }) => apiRequest(`/settings/users/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
    onSuccess: () => {
      queryClient.invalidateQueries(["users"]);
      queryClient.invalidateQueries(["currentStaff"]);
    },
  });
}

export function useDeleteProduct() {
  const queryClient = useQueryClient();
  return useMutation<void, Error, number>({
    mutationFn: (productId: number) =>
      apiRequest(`/inventory/${productId}`, { method: "DELETE" }),
    onSuccess: () => {
      queryClient.invalidateQueries(["products"]);
    },
  });
}

export function useUpdateProduct() {
  const queryClient = useQueryClient();
  return useMutation<any, Error, { id: number; data: Partial<any> }>({
    mutationFn: ({ id, data }) =>
      apiRequest(`/inventory/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
    onSuccess: () => {
      queryClient.invalidateQueries(["products"]);
    },
  });
}

export function useCreateProduct() {
  const queryClient = useQueryClient();
  return useMutation<any, Error, any>({
    mutationFn: (data) =>
      apiRequest(`/inventory/`, { method: "POST", body: JSON.stringify(data) }),
    onSuccess: () => {
      queryClient.invalidateQueries(["products"]);
    },
  });
}

export function useCreateSale() {
  const queryClient = useQueryClient();
  return useMutation<any, Error, any>({
    mutationFn: (data) => apiRequest(`/sales/`, { method: "POST", body: JSON.stringify(data) }),
    onSuccess: () => {
      queryClient.invalidateQueries(["sales"]);
      queryClient.invalidateQueries(["products"]);
    },
  });
}

export function useResolveAlert() {
  const queryClient = useQueryClient();
  return useMutation<any, Error, number>({
    mutationFn: (id) => apiRequest(`/alerts/${id}/resolve`, { method: "PATCH" }),
    onSuccess: () => {
      queryClient.invalidateQueries(["alerts"]);
    },
  });
}

export function useCreateSupplier() {
  const queryClient = useQueryClient();
  return useMutation<any, Error, any>({
    mutationFn: (data) => apiRequest(`/suppliers/`, { method: "POST", body: JSON.stringify(data) }),
    onSuccess: () => {
      queryClient.invalidateQueries(["suppliers"]);
    },
  });
}

export function useDeleteSupplier() {
  const queryClient = useQueryClient();
  return useMutation<void, Error, number | string>({
    mutationFn: (id) => apiRequest(`/suppliers/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      queryClient.invalidateQueries(["suppliers"]);
    },
  });
}
