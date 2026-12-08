import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../environments/environment';
import { ApiResponse, Product, ProductInput } from '../models/product.model';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly endpoint = `${environment.apiUrl}/products.php`;

  constructor(private readonly http: HttpClient) {}

  getAll(search = ''): Observable<Product[]> {
    const params = new HttpParams().set('search', search);
    return this.http.get<ApiResponse<Product[]>>(this.endpoint, { params }).pipe(map((response) => response.data));
  }

  getById(id: number): Observable<Product> {
    return this.http.get<ApiResponse<Product>>(this.endpoint, { params: { id } }).pipe(map((response) => response.data));
  }

  create(product: ProductInput): Observable<Product> {
    return this.http.post<ApiResponse<Product>>(this.endpoint, product).pipe(map((response) => response.data));
  }

  update(id: number, product: ProductInput): Observable<Product> {
    return this.http.put<ApiResponse<Product>>(`${this.endpoint}?id=${id}`, product).pipe(map((response) => response.data));
  }

  delete(id: number): Observable<void> {
    return this.http.delete<ApiResponse<null>>(`${this.endpoint}?id=${id}`).pipe(map(() => undefined));
  }
}
