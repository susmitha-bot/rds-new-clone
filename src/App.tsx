import React, { Suspense } from "react"
import { Routes, Route } from "react-router-dom";
import SidebarLayout from "@/components/layout/SidebarLayout";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import ActivityPage from "./pages/activity/ActivityPage.tsx";

// ---------- Lazy-loaded pages (code-split) ----------

// Auth
const LoginPage = React.lazy(() => import("./pages/auth/LoginPage"));
const ForgotPasswordPage = React.lazy(() => import("./pages/auth/ForgotPasswordPage"));
const VerifyEmailPage = React.lazy(() => import("./pages/auth/VerifyEmailPage"));
const ChangePasswordPage = React.lazy(() => import("./pages/auth/ChangePasswordPage"));

// Dashboard
const DashboardPage = React.lazy(() => import("./pages/dashboard/DashboardPage"));

// Projects
const ProjectsPage = React.lazy(() => import("./pages/projects/ProjectsPage"));
const ProjectDetailPage = React.lazy(() => import("./pages/projects/ProjectDetailPage"));
const ProjectCreatePage = React.lazy(() => import("./pages/projects/ProjectCreatePage"));
const WorkDairyPage = React.lazy(() => import("./pages/projects/WorkDairyPage"));
const WorkDairyScreenshotsPage = React.lazy(() => import("./pages/projects/WorkDairyScreenshotsPage"));
const CreateScopePage = React.lazy(() => import("./pages/projects/CreateScopePage"));
const EditScopePage = React.lazy(() => import("./pages/projects/EditScopePage"));

// Scope
const ScopeDetailPage = React.lazy(() => import("./pages/scope/ScopeDetailPage"));
const CreateSubscopePage = React.lazy(() => import("./pages/scope/CreateSubscopePage"));
const EditSubscopePage = React.lazy(() => import("./pages/scope/EditSubscopePage"));
const SubscopeDetailPage = React.lazy(() => import("./pages/scope/SubscopeDetailPage"));

// Invoices
const InvoicesPage = React.lazy(() => import("./pages/invoices/InvoicesPage"));
const InvoiceCreatePage = React.lazy(() => import("./pages/invoices/InvoiceCreatePage"));
const InvoiceDirectCreatePage = React.lazy(() => import("./pages/invoices/InvoiceDirectCreatePage"));
const InvoiceRdsToRdsPage = React.lazy(() => import("./pages/invoices/InvoiceRdsToRdsPage"));
const InvoiceDetailPage = React.lazy(() => import("./pages/invoices/InvoiceDetailPage"));
const IndianInvoiceDetailPage = React.lazy(() => import("./pages/invoices/IndianInvoiceDetailPage"));
const ReceivedInvoiceDetailPage = React.lazy(() => import("./pages/invoices/ReceivedInvoiceDetailPage"));


// Staff
const StaffDashboardPage = React.lazy(() => import("./pages/staff/StaffDashboardPage"));
const StaffActivityPage = React.lazy(() => import("./pages/staff/StaffActivityPage"));
const StaffProjectListPage = React.lazy(() => import("./pages/staff/StaffProjectListPage"));
const StaffProjectDetailPage = React.lazy(() => import("./pages/staff/StaffProjectDetailPage"));
const StaffScopeDetailPage = React.lazy(() => import("./pages/staff/StaffScopeDetailPage"));
const StaffSubscopeDetailPage = React.lazy(() => import("./pages/staff/StaffSubscopeDetailPage"));
const StaffProfilePage = React.lazy(() => import("./pages/staff/StaffProfilePage"));

// Employees & Team
const RolePermissionPage = React.lazy(() => import("./pages/employees/RolePermissionPage"));
const EmployeesPage = React.lazy(() => import("./pages/employees/EmployeesPage"));
const EmployeeCreatePage = React.lazy(() => import("./pages/employees/EmployeeCreatePage"));
const EmployeeEditPage = React.lazy(() => import("./pages/employees/EmployeeEditPage"));
const EmployeeDetailPage = React.lazy(() => import("./pages/employees/EmployeeDetailPage"));
const TeamPage = React.lazy(() => import("./pages/team/TeamPage"));

// Customers
const CustomersPage = React.lazy(() => import("./pages/customers/CustomersPage"));
const CustomerCreatePage = React.lazy(() => import("./pages/customers/CustomerCreatePage"));
const CustomerDetailPage = React.lazy(() => import("./pages/customers/CustomerDetailPage"));

// Assets
const AssetsPage = React.lazy(() => import("./pages/assets/AssetsPage"));
const HrAssetDetailPage = React.lazy(() => import("./pages/assets/HrAssetDetailPage"));
const AssetCreatePage = React.lazy(() => import("./pages/assets/AssetCreatePage"));

// Vendors
const VendorsPage = React.lazy(() => import("./pages/vendors/VendorsPage"));
const VendorDetailPage = React.lazy(() => import("./pages/vendors/VendorDetailPage"));
const VendorCreatePage = React.lazy(() => import("./pages/vendors/VendorCreatePage"));

// Purchase Orders
const PurchaseOrdersPage = React.lazy(() => import("./pages/purchase-orders/PurchaseOrdersPage"));
const PurchaseOrderCreatePage = React.lazy(() => import("./pages/purchase-orders/PurchaseOrderCreatePage"));
const PurchaseOrderLogPage = React.lazy(() => import("./pages/purchase-orders/PurchaseOrderLogPage"));

// Companies
const CompaniesPage = React.lazy(() => import("./pages/companies/CompaniesPage"));
const CompanyDetailPage = React.lazy(() => import("./pages/companies/CompanyDetailPage"));
const CompanyEditPage = React.lazy(() => import("./pages/companies/CompanyEditPage"));
const CompanyCreatePage = React.lazy(() => import("./pages/companies/CompanyCreatePage"));

// Analytics, Reports, Profile
const AnalyticsPage = React.lazy(() => import("./pages/analytics/AnalyticsPage"));
const ReportsPage = React.lazy(() => import("./pages/reports/ReportsPage"));
const BanksPage = React.lazy(() => import("./pages/banks/BanksPage"));
const BankDetailPage = React.lazy(() => import("./pages/banks/BankDetailPage"));
const ProfilePage = React.lazy(() => import("./pages/profile/ProfilePage"));
const CurrencySettingsPage = React.lazy(() => import("./pages/currency-settings/CurencySetting.tsx"));
const SettingsPage = React.lazy(() => import("./pages/settings/SettingsPage"));
const POApprovalSettingsPage = React.lazy(() => import("./pages/settings/POApprovalSettingsPage"));

// ---------- Loading fallback ----------

function PageLoader() {
  return (
    <div className="flex items-center justify-center h-screen w-full">
      <div className="flex flex-col items-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-slate-800" />
        <p className="text-sm text-slate-500">Loading…</p>
      </div>
    </div>
  )
}

// ---------- App ----------

export function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/login" element={<ProtectedRoute accessBY="non-authed"><LoginPage /></ProtectedRoute>} />
        <Route path="/forgot-password" element={<ProtectedRoute accessBY="non-authed"><ForgotPasswordPage /></ProtectedRoute>} />
        <Route path="/verify-email" element={<ProtectedRoute accessBY="non-authed"><VerifyEmailPage /></ProtectedRoute>} />
        <Route path="/reset-password" element={<ProtectedRoute accessBY="non-authed"><ChangePasswordPage /></ProtectedRoute>} />


        <Route element={<ProtectedRoute accessBY="authed" />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path='/create/newproject' element={<ProjectCreatePage />} />
          <Route path='/project/:projectId/scope/create' element={<CreateScopePage />} />
          <Route path="/project/:projectId/scope/:scopeId/edit" element={<EditScopePage />} />
          <Route path="/project/:projectId/scope/:scopeId/subscope/create" element={<CreateSubscopePage />} />
          <Route path="/project/:projectId/scope/:scopeId/subscope/:subscopeId/edit" element={<EditSubscopePage />} />
          <Route path="/project/:projectId/scope/:scopeId/subscope/:subscopeId" element={<SubscopeDetailPage />} />
          <Route path="/project/:projectId/scope/:scopeId" element={<ScopeDetailPage />} />
          <Route path="/role" element={<RolePermissionPage />} />
          <Route path="/team" element={<TeamPage />} />
          <Route path="/customers" element={<CustomersPage />} />
          <Route path="/customers/add" element={<CustomerCreatePage />} />
          <Route path="/customers/:id" element={<CustomerDetailPage />} />
          <Route path="/project/:id/workdiary" element={<WorkDairyPage />} />
          <Route path="/project/:id/workdiary/:scopeId" element={<WorkDairyScreenshotsPage />} />
          <Route path="/invoice/:id" element={<InvoiceDetailPage />} />
          <Route path="/indian-invoice/:id" element={<IndianInvoiceDetailPage />} />
          <Route path="/received-invoice/:id" element={<ReceivedInvoiceDetailPage />} />
        </Route>

        <Route element={<ProtectedRoute accessBY="authed"><SidebarLayout /></ProtectedRoute>}>
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/project/:id" element={<ProjectDetailPage />} />
          <Route path="/employees" element={<EmployeesPage />} />
          <Route path="/employees/add" element={<EmployeeCreatePage />} />
          <Route path="/employees/:id" element={<EmployeeDetailPage />} />
          <Route path="/employees/:id/edit" element={<EmployeeEditPage />} />
          <Route path="/asset-registry" element={<AssetsPage />} />
          <Route path="/asset-registry/add" element={<AssetCreatePage />} />
          <Route path="/asset-registry/:id/edit" element={<AssetCreatePage />} />
          <Route path="/assets/hr/*" element={<HrAssetDetailPage />} />
          <Route path="/vendors" element={<VendorsPage />} />
          <Route path="/vendor-create" element={<VendorCreatePage />} />
          <Route path="/vendors/:id" element={<VendorDetailPage />} />
          <Route path="/purchase-orders" element={<PurchaseOrdersPage />} />
          <Route path="/purchase-orders/create" element={<PurchaseOrderCreatePage />} />
          <Route path="/purchase-orders/create/:vendorId" element={<PurchaseOrderCreatePage />} />
          <Route path="/purchase-orders/view/:id" element={<PurchaseOrderCreatePage />} />
          <Route path="/purchase-orders/edit/:id" element={<PurchaseOrderCreatePage />} />
          <Route path="/purchase-orders/:poId/log" element={<PurchaseOrderLogPage />} />
          <Route path="/banks" element={<BanksPage />} />
          <Route path="/banks/:id" element={<BankDetailPage />} />
          <Route path="/companies" element={<CompaniesPage />} />
          <Route path="/companies/:id" element={<CompanyDetailPage />} />
          <Route path="/companies/:id/edit" element={<CompanyEditPage />} />
          <Route path="/create-company" element={<CompanyCreatePage />} />
          <Route path="/currency-settings" element={<CurrencySettingsPage />} />
          {/* Analytics & Reports */}
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/settings/po-approval" element={<POApprovalSettingsPage />} />
          <Route path="/activity" element={<ActivityPage />} />
        </Route>

        {/* ----------------  staff  ---------------------- */}
        <Route path="/staff/dashboard" element={<StaffDashboardPage />} />
        <Route path="/staff/activity" element={<StaffActivityPage />} />
        <Route path="/staff/projects" element={<StaffProjectListPage />} />
        <Route path="/staff/project/:id" element={<StaffProjectDetailPage />} />
        <Route path="/staff/scope/:id" element={<StaffScopeDetailPage />} />
        <Route path="/staff/scope/:scopeId/subscope/:id" element={<StaffSubscopeDetailPage />} />
        <Route path="/staff/profile" element={<StaffProfilePage />} />
        <Route path="/invoices" element={<InvoicesPage />} />
        <Route path="/invoice/create" element={<InvoiceCreatePage />} />
        <Route path="/invoice/create/:project_id" element={<InvoiceCreatePage />} />
        <Route path="/invoice/direct-create" element={<InvoiceDirectCreatePage />} />
        <Route path="/invoice/create-rds-to-rds" element={<InvoiceRdsToRdsPage />} />

      </Routes>
    </Suspense>
  )
}

export default App
