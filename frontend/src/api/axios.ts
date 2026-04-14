import axios from "axios";
import { mockAuthApi, mockTransactionApi, mockWalletApi } from "./mockApi";

const ENV_DEMO_MODE = import.meta.env.VITE_DEMO_MODE;
const DEMO_MODE = ENV_DEMO_MODE === "true" || (!ENV_DEMO_MODE && !import.meta.env.VITE_API_BASE_URL);
const API_BASE = (import.meta.env.VITE_API_BASE_URL || (import.meta.env.DEV ? "http://localhost:8000/api" : "/api")).replace(/\/+$/, "");

type ApiResult<T = any> = Promise<{ data: T }>;

export type ApiClient = {
  get<T = any>(url: string): ApiResult<T>;
  post<T = any>(url: string, data?: any): ApiResult<T>;
};

const realAuthApi = axios.create({ baseURL: API_BASE });
const realWalletApi = axios.create({ baseURL: API_BASE });
const realTransactionApi = axios.create({ baseURL: API_BASE });

const attachToken = (instance: any): void => {
  instance.interceptors.request.use((config: any) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });
};

if (!DEMO_MODE) {
  attachToken(realAuthApi);
  attachToken(realWalletApi);
  attachToken(realTransactionApi);
}

const authApi: ApiClient = DEMO_MODE ? mockAuthApi : (realAuthApi as unknown as ApiClient);
const walletApi: ApiClient = DEMO_MODE ? mockWalletApi : (realWalletApi as unknown as ApiClient);
const transactionApi: ApiClient = DEMO_MODE ? mockTransactionApi : (realTransactionApi as unknown as ApiClient);

export { authApi, walletApi, transactionApi };
export default authApi; // Default for backward compatibility

