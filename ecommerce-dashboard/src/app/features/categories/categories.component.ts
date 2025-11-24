import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CategoryService } from '../../core/services/category.service';
import { Category } from '../../models';

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './categories.component.html'
})
export class CategoriesComponent implements OnInit {
  private categoryService = inject(CategoryService);

  categories = signal<Category[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);
  success = signal<string | null>(null);

  // Form state
  showForm = signal(false);
  editingCategoryId = signal<string | null>(null);
  categoryName = '';
  categoryDescription = '';

  // Delete confirmation
  deletingCategoryId = signal<string | null>(null);

  async ngOnInit() {
    await this.loadCategories();
  }

  async loadCategories() {
    this.loading.set(true);
    this.error.set(null);
    try {
      const categories = await this.categoryService.getCategories();
      
      // Get product counts for each category
      const categoriesWithCounts = await Promise.all(
        categories.map(async (category) => {
          const productCount = await this.categoryService.getCategoryProductCount(category.id);
          return { ...category, productCount };
        })
      );
      
      this.categories.set(categoriesWithCounts);
    } catch (err: any) {
      this.error.set(err.message || 'Failed to load categories');
    } finally {
      this.loading.set(false);
    }
  }

  openAddForm() {
    this.showForm.set(true);
    this.editingCategoryId.set(null);
    this.categoryName = '';
    this.categoryDescription = '';
    this.error.set(null);
    this.success.set(null);
  }

  openEditForm(category: Category) {
    this.showForm.set(true);
    this.editingCategoryId.set(category.id);
    this.categoryName = category.name;
    this.categoryDescription = category.description || '';
    this.error.set(null);
    this.success.set(null);
  }

  closeForm() {
    this.showForm.set(false);
    this.editingCategoryId.set(null);
    this.categoryName = '';
    this.categoryDescription = '';
    this.error.set(null);
  }

  async onSubmit() {
    if (!this.categoryName.trim()) {
      this.error.set('Category name is required');
      return;
    }

    this.loading.set(true);
    this.error.set(null);
    this.success.set(null);

    try {
      const categoryData = {
        name: this.categoryName.trim(),
        description: this.categoryDescription.trim()
      };

      if (this.editingCategoryId()) {
        await this.categoryService.updateCategory(this.editingCategoryId()!, categoryData);
        this.success.set('Category updated successfully');
      } else {
        await this.categoryService.createCategory(categoryData);
        this.success.set('Category created successfully');
      }

      await this.loadCategories();
      this.closeForm();
      
      // Clear success message after 3 seconds
      setTimeout(() => this.success.set(null), 3000);
    } catch (err: any) {
      this.error.set(err.message || 'Failed to save category');
    } finally {
      this.loading.set(false);
    }
  }

  confirmDelete(categoryId: string) {
    this.deletingCategoryId.set(categoryId);
  }

  cancelDelete() {
    this.deletingCategoryId.set(null);
  }

  async deleteCategory(categoryId: string) {
    this.loading.set(true);
    this.error.set(null);
    this.success.set(null);

    try {
      await this.categoryService.deleteCategory(categoryId);
      this.success.set('Category deleted successfully');
      await this.loadCategories();
      this.deletingCategoryId.set(null);
      
      // Clear success message after 3 seconds
      setTimeout(() => this.success.set(null), 3000);
    } catch (err: any) {
      this.error.set(err.message || 'Failed to delete category');
      this.deletingCategoryId.set(null);
    } finally {
      this.loading.set(false);
    }
  }
}
