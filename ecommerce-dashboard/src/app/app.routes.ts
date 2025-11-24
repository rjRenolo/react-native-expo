import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';
import { LayoutComponent } from './shared/components/layout.component';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/dashboard',
    pathMatch: 'full'
  },
  {
    path: 'auth',
    children: [
      {
        path: 'login',
        loadComponent: () => import('./features/auth/login/login').then(m => m.Login)
      }
    ]
  },
  {
    path: '',
    component: LayoutComponent,
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        canActivate: [roleGuard],
        data: { roles: ['admin', 'product_manager', 'order_manager'] },
        loadComponent: () => import('./features/dashboard/dashboard').then(m => m.Dashboard)
      },
      {
        path: 'products',
        canActivate: [roleGuard],
        data: { roles: ['admin', 'product_manager'] },
        loadComponent: () => import('./features/products/products').then(m => m.Products)
      },
      {
        path: 'products/add',
        canActivate: [roleGuard],
        data: { roles: ['admin', 'product_manager'] },
        loadComponent: () => import('./features/products/product-form/product-form').then(m => m.ProductForm)
      },
      {
        path: 'products/edit/:id',
        canActivate: [roleGuard],
        data: { roles: ['admin', 'product_manager'] },
        loadComponent: () => import('./features/products/product-form/product-form').then(m => m.ProductForm)
      },
      {
        path: 'categories',
        canActivate: [roleGuard],
        data: { roles: ['admin', 'product_manager'] },
        loadComponent: () => import('./features/categories/categories.component').then(m => m.CategoriesComponent)
      },
      {
        path: 'orders',
        canActivate: [roleGuard],
        data: { roles: ['admin', 'order_manager'] },
        loadComponent: () => import('./features/orders/orders').then(m => m.Orders)
      },
      {
        path: 'orders/:id',
        canActivate: [roleGuard],
        data: { roles: ['admin', 'order_manager'] },
        loadComponent: () => import('./features/orders/order-details').then(m => m.OrderDetails)
      },
      {
        path: 'users',
        canActivate: [roleGuard],
        data: { roles: ['admin'] },
        loadComponent: () => import('./features/users/users').then(m => m.Users)
      },
      {
        path: 'users/:id',
        canActivate: [roleGuard],
        data: { roles: ['admin'] },
        loadComponent: () => import('./features/users/customer-details').then(m => m.CustomerDetailsComponent)
      },
      {
        path: 'admin-users',
        canActivate: [roleGuard],
        data: { roles: ['admin'] },
        loadComponent: () => import('./features/users/admin-users').then(m => m.AdminUsersComponent)
      },
      {
        path: 'inventory',
        canActivate: [roleGuard],
        data: { roles: ['admin', 'product_manager'] },
        loadComponent: () => import('./features/inventory/inventory').then(m => m.Inventory)
      },
      {
        path: 'support',
        canActivate: [roleGuard],
        data: { roles: ['admin'] },
        loadComponent: () => import('./features/support/support.component').then(m => m.SupportComponent)
      },
      {
        path: 'support/:id',
        canActivate: [roleGuard],
        data: { roles: ['admin'] },
        loadComponent: () => import('./features/support/support-chat.component').then(m => m.SupportChatComponent)
      },
      {
        path: 'analytics',
        canActivate: [roleGuard],
        data: { roles: ['admin'] },
        loadComponent: () => import('./features/analytics/analytics').then(m => m.Analytics)
      }
    ]
  },
  {
    path: 'unauthorized',
    loadComponent: () => import('./shared/components/unauthorized/unauthorized').then(m => m.Unauthorized)
  },
  {
    path: '**',
    redirectTo: '/dashboard'
  }
];
