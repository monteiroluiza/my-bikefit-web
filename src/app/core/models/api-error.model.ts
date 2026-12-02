/** Formato padrao de erro devolvido pela API (e usado para erros de rede). */
export interface ApiError {
  code: string;
  message: string;
  fieldErrors: Record<string, string>;
  status: number;
}
