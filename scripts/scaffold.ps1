$ErrorActionPreference = "Stop"

$dirs = @(
  "src/app/providers",
  "src/app/router",
  "src/app/styles",

  "src/api",

  "src/assets",

  "src/components/ui/Button",
  "src/components/ui/Input",
  "src/components/ui/Textarea",
  "src/components/ui/Switch",
  "src/components/ui/Modal",
  "src/components/ui/Loader",
  "src/components/ui/EmptyState",
  "src/components/ui/PageError",

  "src/components/public/RestaurantHero",
  "src/components/public/CategoryTabs",
  "src/components/public/MenuCategorySection",
  "src/components/public/MenuItemCard",

  "src/components/admin/AdminSidebar",
  "src/components/admin/AdminHeader",
  "src/components/admin/CategoryForm",
  "src/components/admin/MenuItemForm",
  "src/components/admin/RestaurantSettingsForm",
  "src/components/admin/ImageUploadField",
  "src/components/admin/SortOrderActions",

  "src/features/auth/hooks",
  "src/features/auth/store",
  "src/features/auth/utils",

  "src/features/restaurant/hooks",
  "src/features/restaurant/utils",

  "src/features/categories/hooks",
  "src/features/categories/utils",

  "src/features/menu-items/hooks",
  "src/features/menu-items/utils",

  "src/features/notifications/store",
  "src/features/notifications/ui",

  "src/hooks",

  "src/layouts/PublicLayout",
  "src/layouts/AdminLayout",

  "src/pages/public/MenuPage",
  "src/pages/admin/AdminLoginPage",
  "src/pages/admin/AdminDashboardPage",
  "src/pages/admin/AdminCategoriesPage",
  "src/pages/admin/AdminMenuItemsPage",
  "src/pages/admin/AdminRestaurantPage",
  "src/pages/not-found",

  "src/types",
  "src/utils"
)

$files = @(
  "src/app/providers/AppProviders.tsx",
  "src/app/router/AppRouter.tsx",
  "src/app/router/routePaths.ts",
  "src/app/router/router.types.ts",
  "src/app/styles/reset.scss",
  "src/app/styles/variables.scss",
  "src/app/styles/global.scss",

  "src/api/supabaseClient.ts",
  "src/api/restaurantApi.ts",
  "src/api/categoriesApi.ts",
  "src/api/menuItemsApi.ts",
  "src/api/storageApi.ts",
  "src/api/authApi.ts",

  "src/components/ui/Button/Button.tsx",
  "src/components/ui/Button/Button.module.scss",
  "src/components/ui/Input/Input.tsx",
  "src/components/ui/Input/Input.module.scss",
  "src/components/ui/Textarea/Textarea.tsx",
  "src/components/ui/Textarea/Textarea.module.scss",
  "src/components/ui/Switch/Switch.tsx",
  "src/components/ui/Switch/Switch.module.scss",
  "src/components/ui/Modal/Modal.tsx",
  "src/components/ui/Modal/Modal.module.scss",
  "src/components/ui/Loader/Loader.tsx",
  "src/components/ui/Loader/Loader.module.scss",
  "src/components/ui/EmptyState/EmptyState.tsx",
  "src/components/ui/EmptyState/EmptyState.module.scss",
  "src/components/ui/PageError/PageError.tsx",
  "src/components/ui/PageError/PageError.module.scss",

  "src/components/public/RestaurantHero/RestaurantHero.tsx",
  "src/components/public/RestaurantHero/RestaurantHero.module.scss",
  "src/components/public/CategoryTabs/CategoryTabs.tsx",
  "src/components/public/CategoryTabs/CategoryTabs.module.scss",
  "src/components/public/MenuCategorySection/MenuCategorySection.tsx",
  "src/components/public/MenuCategorySection/MenuCategorySection.module.scss",
  "src/components/public/MenuItemCard/MenuItemCard.tsx",
  "src/components/public/MenuItemCard/MenuItemCard.module.scss",

  "src/components/admin/AdminSidebar/AdminSidebar.tsx",
  "src/components/admin/AdminSidebar/AdminSidebar.module.scss",
  "src/components/admin/AdminHeader/AdminHeader.tsx",
  "src/components/admin/AdminHeader/AdminHeader.module.scss",
  "src/components/admin/CategoryForm/CategoryForm.tsx",
  "src/components/admin/CategoryForm/CategoryForm.module.scss",
  "src/components/admin/MenuItemForm/MenuItemForm.tsx",
  "src/components/admin/MenuItemForm/MenuItemForm.module.scss",
  "src/components/admin/RestaurantSettingsForm/RestaurantSettingsForm.tsx",
  "src/components/admin/RestaurantSettingsForm/RestaurantSettingsForm.module.scss",
  "src/components/admin/ImageUploadField/ImageUploadField.tsx",
  "src/components/admin/ImageUploadField/ImageUploadField.module.scss",
  "src/components/admin/SortOrderActions/SortOrderActions.tsx",
  "src/components/admin/SortOrderActions/SortOrderActions.module.scss",

  "src/features/auth/hooks/useAuthGuard.ts",
  "src/features/auth/store/authStore.ts",
  "src/features/auth/utils/authMapper.ts",

  "src/features/restaurant/hooks/useRestaurantSettings.ts",
  "src/features/restaurant/hooks/useUpdateRestaurantSettings.ts",
  "src/features/restaurant/utils/restaurantValidators.ts",

  "src/features/categories/hooks/useCategories.ts",
  "src/features/categories/hooks/useCreateCategory.ts",
  "src/features/categories/hooks/useUpdateCategory.ts",
  "src/features/categories/hooks/useDeleteCategory.ts",
  "src/features/categories/utils/categoriesSelectors.ts",
  "src/features/categories/utils/categoriesValidators.ts",

  "src/features/menu-items/hooks/useMenuItems.ts",
  "src/features/menu-items/hooks/useCreateMenuItem.ts",
  "src/features/menu-items/hooks/useUpdateMenuItem.ts",
  "src/features/menu-items/hooks/useDeleteMenuItem.ts",
  "src/features/menu-items/utils/menuItemsSelectors.ts",
  "src/features/menu-items/utils/menuItemsValidators.ts",

  "src/features/notifications/store/notificationsStore.ts",
  "src/features/notifications/ui/NotificationsViewport.tsx",
  "src/features/notifications/ui/NotificationsViewport.module.scss",

  "src/hooks/useAsyncFn.ts",
  "src/hooks/useDisclosure.ts",
  "src/hooks/useMounted.ts",

  "src/layouts/PublicLayout/PublicLayout.tsx",
  "src/layouts/PublicLayout/PublicLayout.module.scss",
  "src/layouts/AdminLayout/AdminLayout.tsx",
  "src/layouts/AdminLayout/AdminLayout.module.scss",

  "src/pages/public/MenuPage/MenuPage.tsx",
  "src/pages/public/MenuPage/MenuPage.module.scss",
  "src/pages/admin/AdminLoginPage/AdminLoginPage.tsx",
  "src/pages/admin/AdminLoginPage/AdminLoginPage.module.scss",
  "src/pages/admin/AdminDashboardPage/AdminDashboardPage.tsx",
  "src/pages/admin/AdminDashboardPage/AdminDashboardPage.module.scss",
  "src/pages/admin/AdminCategoriesPage/AdminCategoriesPage.tsx",
  "src/pages/admin/AdminCategoriesPage/AdminCategoriesPage.module.scss",
  "src/pages/admin/AdminMenuItemsPage/AdminMenuItemsPage.tsx",
  "src/pages/admin/AdminMenuItemsPage/AdminMenuItemsPage.module.scss",
  "src/pages/admin/AdminRestaurantPage/AdminRestaurantPage.tsx",
  "src/pages/admin/AdminRestaurantPage/AdminRestaurantPage.module.scss",
  "src/pages/not-found/NotFoundPage.tsx",
  "src/pages/not-found/NotFoundPage.module.scss",

  "src/types/api.types.ts",
  "src/types/app.types.ts",
  "src/types/auth.types.ts",
  "src/types/restaurant.types.ts",
  "src/types/category.types.ts",
  "src/types/menu-item.types.ts",
  "src/types/supabase.types.ts",

  "src/utils/cn.ts",
  "src/utils/formatPrice.ts",
  "src/utils/formatPhone.ts",
  "src/utils/getPublicFilePath.ts",
  "src/utils/getImageUrl.ts",
  "src/utils/sortByOrder.ts",
  "src/utils/slugify.ts",
  "src/utils/assertEnv.ts",

  "src/App.tsx",
  "src/main.tsx",
  "src/vite-env.d.ts",

  ".env.example"
)

Write-Host "Создаю папки..." -ForegroundColor Cyan
foreach ($dir in $dirs) {
  New-Item -ItemType Directory -Force -Path $dir | Out-Null
}

Write-Host "Создаю файлы..." -ForegroundColor Cyan
foreach ($file in $files) {
  if (!(Test-Path $file)) {
    New-Item -ItemType File -Path $file | Out-Null
  }
}

Write-Host "Готово. Структура создана." -ForegroundColor Green