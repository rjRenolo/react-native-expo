import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ProductService, ProductFilters, ProductSort } from '../../core/services/product.service';
import { CategoryService } from '../../core/services/category.service';
import { AuthService } from '../../core/services/auth.service';
import { Product, Category } from '../../models';
import { DocumentSnapshot } from 'firebase/firestore';

@Component({
  selector: 'app-products',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './products.html',
  styleUrl: './products.css',
})
export class Products implements OnInit {
  private productService = inject(ProductService);
  private categoryService = inject(CategoryService);
  private authService = inject(AuthService);
  private router = inject(Router);

  products = signal<Product[]>([]);
  categories = signal<Category[]>([]);
  isLoading = signal<boolean>(false);
  error = signal<string | null>(null);
  
  // Pagination
  currentPage = signal<number>(1);
  pageSize = 20;
  hasMore = signal<boolean>(true);
  lastDoc: DocumentSnapshot | null = null;
  
  // Filters
  searchTerm = signal<string>('');
  selectedCategory = signal<string>('');
  selectedStatus = signal<string>('all');
  
  // Sorting
  sortField = signal<'name' | 'price' | 'stock' | 'createdAt'>('createdAt');
  sortDirection = signal<'asc' | 'desc'>('desc');
  
  // Selection for bulk operations
  selectedProducts = signal<Set<string>>(new Set());
  selectAll = signal<boolean>(false);

  async ngOnInit() {
    await this.loadCategories();
    await this.loadProducts();
  }

  async loadCategories() {
    try {
      const cats = await this.categoryService.getCategories();
      this.categories.set(cats);
    } catch (err) {
      console.error('Error loading categories:', err);
    }
  }

  async loadProducts(reset: boolean = false) {
    try {
      this.isLoading.set(true);
      this.error.set(null);

      if (reset) {
        this.lastDoc = null;
        this.currentPage.set(1);
        this.products.set([]);
      }

      const filters: ProductFilters = {
        searchTerm: this.searchTerm() || undefined,
        category: this.selectedCategory() || undefined,
        isActive: this.selectedStatus() === 'all' ? undefined : this.selectedStatus() === 'active'
      };

      const sort: ProductSort = {
        field: this.sortField(),
        direction: this.sortDirection()
      };

      const { products, lastDoc } = await this.productService.getProducts(
        this.pageSize,
        filters,
        sort,
        reset ? undefined : (this.lastDoc || undefined)
      );

      if (reset) {
        this.products.set(products);
      } else {
        this.products.set([...this.products(), ...products]);
      }

      this.lastDoc = lastDoc;
      this.hasMore.set(products.length === this.pageSize);
    } catch (err: any) {
      console.error('Error loading products:', err);
      this.error.set('Failed to load products. Please try again.');
    } finally {
      this.isLoading.set(false);
    }
  }

  onSearchChange() {
    this.loadProducts(true);
  }

  onCategoryChange() {
    this.loadProducts(true);
  }

  onStatusChange() {
    this.loadProducts(true);
  }

  onSortChange(field: 'name' | 'price' | 'stock' | 'createdAt') {
    if (this.sortField() === field) {
      this.sortDirection.set(this.sortDirection() === 'asc' ? 'desc' : 'asc');
    } else {
      this.sortField.set(field);
      this.sortDirection.set('asc');
    }
    this.loadProducts(true);
  }

  loadMore() {
    if (this.hasMore() && !this.isLoading()) {
      this.currentPage.set(this.currentPage() + 1);
      this.loadProducts(false);
    }
  }

  toggleProductSelection(productId: string) {
    const selected = new Set(this.selectedProducts());
    if (selected.has(productId)) {
      selected.delete(productId);
    } else {
      selected.add(productId);
    }
    this.selectedProducts.set(selected);
    this.selectAll.set(selected.size === this.products().length);
  }

  toggleSelectAll() {
    const newSelectAll = !this.selectAll();
    this.selectAll.set(newSelectAll);
    
    if (newSelectAll) {
      const allIds = new Set(this.products().map(p => p.id));
      this.selectedProducts.set(allIds);
    } else {
      this.selectedProducts.set(new Set());
    }
  }

  async deleteProduct(productId: string) {
    if (!confirm('Are you sure you want to delete this product?')) {
      return;
    }

    try {
      await this.productService.deleteProduct(productId);
      await this.loadProducts(true);
    } catch (err) {
      console.error('Error deleting product:', err);
      alert('Failed to delete product. Please try again.');
    }
  }

  async bulkDelete() {
    const count = this.selectedProducts().size;
    if (count === 0) return;

    if (!confirm(`Are you sure you want to delete ${count} product(s)?`)) {
      return;
    }

    try {
      this.isLoading.set(true);
      await this.productService.bulkDeleteProducts(Array.from(this.selectedProducts()));
      this.selectedProducts.set(new Set());
      this.selectAll.set(false);
      await this.loadProducts(true);
    } catch (err) {
      console.error('Error bulk deleting products:', err);
      alert('Failed to delete products. Please try again.');
    } finally {
      this.isLoading.set(false);
    }
  }

  async bulkToggleStatus(isActive: boolean) {
    const count = this.selectedProducts().size;
    if (count === 0) return;

    try {
      this.isLoading.set(true);
      await this.productService.bulkUpdateProducts(
        Array.from(this.selectedProducts()),
        { isActive }
      );
      this.selectedProducts.set(new Set());
      this.selectAll.set(false);
      await this.loadProducts(true);
    } catch (err) {
      console.error('Error bulk updating products:', err);
      alert('Failed to update products. Please try again.');
    } finally {
      this.isLoading.set(false);
    }
  }

  getStockStatus(stock: number) {
    return this.productService.getStockStatus(stock);
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-CA', {
      style: 'currency',
      currency: 'CAD'
    }).format(amount);
  }

  navigateToAdd() {
    this.router.navigate(['/products/add']);
  }

  navigateToEdit(productId: string) {
    this.router.navigate(['/products/edit', productId]);
  }
}
