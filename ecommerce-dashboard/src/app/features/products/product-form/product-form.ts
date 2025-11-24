import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ProductService } from '../../../core/services/product.service';
import { CategoryService } from '../../../core/services/category.service';
import { AuthService } from '../../../core/services/auth.service';
import { Product, Category } from '../../../models';

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './product-form.html',
  styleUrl: './product-form.css'
})
export class ProductForm implements OnInit {
  private productService = inject(ProductService);
  private categoryService = inject(CategoryService);
  private authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  loading = signal<boolean>(false);
  error = signal<string | null>(null);
  success = signal<string | null>(null);
  
  categories = signal<Category[]>([]);
  isEditMode = signal<boolean>(false);
  productId = signal<string | null>(null);

  // Form fields - using regular properties for ngModel
  name = '';
  description = '';
  category = '';
  price = 0;
  stock = 0;
  isActive = true;
  
  // Image handling
  selectedImages = signal<File[]>([]);
  existingImages = signal<string[]>([]);
  imagePreviews = signal<string[]>([]);
  uploadProgress = signal<number>(0);

  ngOnInit() {
    this.loadCategories();
    
    // Check if we're in edit mode
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode.set(true);
      this.productId.set(id);
      this.loadProduct(id);
    }
  }

  async loadCategories() {
    try {
      const cats = await this.categoryService.getCategories();
      this.categories.set(cats);
    } catch (error) {
      console.error('Error loading categories:', error);
      this.error.set('Failed to load categories');
    }
  }

  async loadProduct(id: string) {
    this.loading.set(true);
    try {
      const product = await this.productService.getProduct(id);
      
      if (product) {
        this.name = product.name;
        this.description = product.description;
        this.category = product.category;
        this.price = product.price;
        this.stock = product.stock;
        this.isActive = product.isActive;
        this.existingImages.set(product.images || []);
      } else {
        this.error.set('Product not found');
      }
    } catch (error) {
      console.error('Error loading product:', error);
      this.error.set('Failed to load product');
    } finally {
      this.loading.set(false);
    }
  }

  onImageSelect(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const files = Array.from(input.files);
      
      // Limit to 5 images total
      const currentTotal = this.existingImages().length + this.selectedImages().length;
      const availableSlots = 5 - currentTotal;
      const filesToAdd = files.slice(0, availableSlots);
      
      this.selectedImages.update(current => [...current, ...filesToAdd]);
      
      // Generate previews
      filesToAdd.forEach(file => {
        const reader = new FileReader();
        reader.onload = (e) => {
          this.imagePreviews.update(current => [...current, e.target?.result as string]);
        };
        reader.readAsDataURL(file);
      });
    }
  }

  removeNewImage(index: number) {
    this.selectedImages.update(current => current.filter((_, i) => i !== index));
    this.imagePreviews.update(current => current.filter((_, i) => i !== index));
  }

  async removeExistingImage(url: string, index: number) {
    if (!confirm('Remove this image?')) return;
    
    this.existingImages.update(current => current.filter((_, i) => i !== index));
  }

  async onSubmit() {
    // Validation
    if (!this.name.trim()) {
      this.error.set('Product name is required');
      return;
    }
    if (!this.category) {
      this.error.set('Category is required');
      return;
    }
    if (this.price <= 0) {
      this.error.set('Price must be greater than 0');
      return;
    }
    if (this.stock < 0) {
      this.error.set('Stock cannot be negative');
      return;
    }

    this.loading.set(true);
    this.error.set(null);
    this.success.set(null);

    try {
      const user = this.authService.currentUser();
      if (!user) throw new Error('Not authenticated');

      const productData: Partial<Product> = {
        name: this.name,
        description: this.description,
        category: this.category,
        price: this.price,
        stock: this.stock,
        isActive: this.isActive,
      };

      let productId = this.productId();

      if (this.isEditMode() && productId) {
        // Update existing product
        await this.productService.updateProduct(productId, productData);
        
        // Upload new images if any
        if (this.selectedImages().length > 0) {
          const newUrls = await this.productService.uploadProductImages(
            productId,
            this.selectedImages()
          );
          
          // Combine with existing images
          const allImages = [...this.existingImages(), ...newUrls];
          await this.productService.updateProduct(productId, { images: allImages });
        } else if (this.existingImages().length > 0) {
          await this.productService.updateProduct(productId, { 
            images: this.existingImages() 
          });
        }

        this.success.set('Product updated successfully!');
      } else {
        // Create new product
        productId = await this.productService.createProduct(
          {
            ...productData,
            rating: 0,
            reviewCount: 0,
            images: [],
          } as Omit<Product, 'id' | 'createdAt' | 'updatedAt'>,
          user.uid
        );

        // Upload images if any
        if (this.selectedImages().length > 0) {
          const imageUrls = await this.productService.uploadProductImages(
            productId,
            this.selectedImages()
          );
          await this.productService.updateProduct(productId, { images: imageUrls });
        }

        this.success.set('Product created successfully!');
      }

      // Redirect after short delay
      setTimeout(() => {
        this.router.navigate(['/products']);
      }, 1500);

    } catch (error: any) {
      console.error('Error saving product:', error);
      this.error.set(error.message || 'Failed to save product');
    } finally {
      this.loading.set(false);
    }
  }

  cancel() {
    this.router.navigate(['/products']);
  }
}
