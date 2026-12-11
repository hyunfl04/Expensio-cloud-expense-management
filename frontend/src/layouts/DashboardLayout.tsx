import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  Building2,
  ChevronDown,
  ChevronRight,
  HelpCircle,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  User as UserIcon,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { ExpensioLogo } from '@/components/brand/ExpensioLogo';
import { Tooltip } from '@/components/ui/Tooltip';
import { ROUTE_TITLES, SIDEBAR_NAV_GROUPS } from '@/config/navigation';
import { useApp } from '@/contexts/AppContext';
import { useApprovals } from '@/contexts/ApprovalContext';
import { ROLE_LABELS, type UserRole } from '@/types';
import { cn } from '@/utils/cn';

const ThreeDBackground = lazy(
  () => import('@/components/three/ThreeDBackground')
);

const ALL_ROLES: UserRole[] = [
  'EMPLOYEE',
  'MANAGER',
  'ACCOUNTANT',
  'COMPANY_ADMIN',
];

export const DashboardLayout: React.FC = () => {
  const {
    user,
    setRole,
    companies,
    activeCompany,
    setActiveCompanyId,
    currency,
    setCurrency,
    sidebarCollapsed,
    toggleSidebar,
    notifications,
    unreadCount,
    markAllNotificationsRead,
  } = useApp();

  const { approvals } = useApprovals();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [companyMenuOpen, setCompanyMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const notifRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMobileDrawerOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (notifRef.current && !notifRef.current.contains(target)) {
        setNotifOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(target)) {
        setUserMenuOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileDrawerOpen(false);
        setNotifOpen(false);
        setUserMenuOpen(false);
        setCompanyMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const pendingApprovalsCount = useMemo(
    () => approvals.filter((a) => a.status === 'pending').length,
    [approvals]
  );

  const visibleNavGroups = useMemo(
    () =>
      SIDEBAR_NAV_GROUPS.map((group) => ({
        ...group,
        items: group.items
          .filter((item) => item.roles.includes(user.role))
          .map((item) =>
            item.id === 'approvals'
              ? { ...item, badgeCount: pendingApprovalsCount }
              : item
          ),
      })).filter((group) => group.items.length > 0),
    [user.role, pendingApprovalsCount]
  );

  const breadcrumbs = useMemo(() => {
    const segments = location.pathname.split('/').filter(Boolean);
    if (segments.length === 0) return [{ label: 'Dashboard', path: '/dashboard' }];

    const crumbs: { label: string; path: string }[] = [];
    let currentPath = '';
    for (const segment of segments) {
      currentPath += `/${segment}`;
      const known = ROUTE_TITLES[currentPath];
      const fallback =
        segment.startsWith('EX-') ||
        segment.startsWith('INV-') ||
        segment.startsWith('APR-')
          ? segment
          : segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, ' ');
      crumbs.push({ label: known ?? fallback, path: currentPath });
    }
    return crumbs;
  }, [location.pathname]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    toast.info(`Searching Expensio for "${searchQuery.trim()}"`);
  };

  const renderSidebarContent = (isMobile = false) => {
    const collapsed = isMobile ? false : sidebarCollapsed;

    return (
      <div className="flex h-full flex-col bg-[#163A63] text-white">
        {/* Brand Header */}
        <div
          className={cn(
            'flex h-[70px] shrink-0 items-center border-b border-white/10 px-4',
            collapsed ? 'justify-center' : 'justify-between'
          )}
        >
          <Link to="/dashboard" className="inline-flex items-center">
            <ExpensioLogo variant="light" collapsed={collapsed} />
          </Link>

          {isMobile && (
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(false)}
              aria-label="Close navigation menu"
              className="rounded-lg p-1.5 text-blue-100/80 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Company Switcher */}
        <div className="px-3 pt-4 pb-2">
          <div className="relative">
            <Tooltip content={activeCompany.name} enabled={collapsed}>
              <button
                type="button"
                onClick={() => !collapsed && setCompanyMenuOpen((prev) => !prev)}
                className={cn(
                  'flex w-full items-center gap-2.5 rounded-lg border border-white/10 bg-white/8 px-3 py-2 text-left transition-colors hover:bg-white/12 cursor-pointer',
                  collapsed && 'justify-center px-0'
                )}
              >
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#2563EB] text-white">
                  <Building2 className="h-4 w-4" />
                </div>
                {!collapsed && (
                  <>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-semibold text-white leading-tight">
                        {activeCompany.name}
                      </p>
                      <p className="truncate text-[11px] text-blue-200/75">
                        {activeCompany.plan} Plan
                      </p>
                    </div>
                    <ChevronDown className="h-4 w-4 shrink-0 text-blue-200/75" />
                  </>
                )}
              </button>
            </Tooltip>

            {companyMenuOpen && !collapsed && (
              <div className="absolute left-0 right-0 top-full z-30 mt-1.5 rounded-lg border border-[#E2E8F0] bg-white py-1.5 text-[#172B4D] shadow-lg">
                <p className="px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  Switch Company
                </p>
                {companies.map((company) => {
                  const selected = company.id === activeCompany.id;
                  return (
                    <button
                      key={company.id}
                      type="button"
                      onClick={() => {
                        setActiveCompanyId(company.id);
                        setCompanyMenuOpen(false);
                        toast.success(`Switched workspace to ${company.name}`);
                      }}
                      className={cn(
                        'flex w-full items-center justify-between px-3 py-2 text-left text-[13px] transition-colors cursor-pointer',
                        selected
                          ? 'bg-[#EFF6FF] font-semibold text-[#2563EB]'
                          : 'hover:bg-[#F8FAFC] text-[#172B4D]'
                      )}
                    >
                      <span className="truncate">{company.name}</span>
                      <span className="ml-2 text-[11px] text-[#64748B]">
                        {company.defaultCurrency}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Navigation Groups */}
        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-5" aria-label="Main navigation">
          {visibleNavGroups.map((group) => (
            <div key={group.id}>
              {!collapsed ? (
                <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-blue-200/60">
                  {group.label}
                </p>
              ) : (
                <div className="mx-auto my-2 h-px w-8 bg-white/10" />
              )}

              <ul className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.id}>
                      <Tooltip content={item.label} enabled={collapsed}>
                        <NavLink
                          to={item.path}
                          className={({ isActive }) =>
                            cn(
                              'flex items-center gap-3 rounded-lg px-3 py-2.5 text-[14px] font-medium transition-all duration-150 w-full',
                              collapsed && 'justify-center px-0',
                              isActive
                                ? 'bg-[#2563EB] text-white shadow-sm'
                                : 'text-blue-100/80 hover:bg-white/10 hover:text-white'
                            )
                          }
                        >
                          <Icon className="h-[18px] w-[18px] shrink-0" />
                          {!collapsed && (
                            <>
                              <span className="flex-1 truncate">{item.label}</span>
                              {item.badgeCount !== undefined && item.badgeCount > 0 && (
                                <span className="rounded-full bg-white/20 px-2 py-0.5 text-[11px] font-semibold text-white">
                                  {item.badgeCount}
                                </span>
                              )}
                            </>
                          )}
                        </NavLink>
                      </Tooltip>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Sidebar Footer: Collapse on Desktop/Tablet, Role & Currency Controls on Mobile */}
        {isMobile ? (
          <div className="border-t border-white/10 p-3 space-y-2.5">
            <div>
              <label
                htmlFor="mobile-role-select"
                className="block text-[11px] font-semibold uppercase tracking-wider text-blue-200/70 mb-1"
              >
                Preview Role
              </label>
              <select
                id="mobile-role-select"
                value={user.role}
                onChange={(e) => {
                  const nextRole = e.target.value as UserRole;
                  setRole(nextRole);
                  toast.info(`Switched preview role to ${ROLE_LABELS[nextRole]}`);
                }}
                className="h-9 w-full rounded-lg border border-white/15 bg-white/10 px-2.5 text-[13px] font-medium text-white focus:outline-none"
              >
                {ALL_ROLES.map((r) => (
                  <option key={r} value={r} className="text-[#172B4D]">
                    {ROLE_LABELS[r]}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] text-blue-200/80">Currency</span>
              <div className="inline-flex rounded-lg border border-white/15 bg-white/10 p-0.5 text-[11.5px] font-semibold">
                {(['VND', 'USD'] as const).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setCurrency(code)}
                    className={cn(
                      'rounded-md px-2.5 py-1 transition-colors cursor-pointer',
                      currency === code
                        ? 'bg-[#2563EB] text-white'
                        : 'text-blue-100/80'
                    )}
                  >
                    {code}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="border-t border-white/10 p-3">
            <button
              type="button"
              onClick={toggleSidebar}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className={cn(
                'flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium text-blue-100/80 transition-colors hover:bg-white/10 hover:text-white cursor-pointer',
                collapsed && 'justify-center px-0'
              )}
            >
              {collapsed ? (
                <PanelLeftOpen className="h-[18px] w-[18px] shrink-0" />
              ) : (
                <>
                  <PanelLeftClose className="h-[18px] w-[18px] shrink-0" />
                  <span>Collapse Sidebar</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen flex bg-[#F5F7FB] text-[#172B4D]">
      {/* Desktop / Tablet Fixed Sidebar */}
      <aside
        className={cn(
          'hidden md:block shrink-0 transition-[width] duration-200 ease-out sticky top-0 h-screen z-30',
          sidebarCollapsed ? 'w-[76px]' : 'w-[256px]'
        )}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Drawer */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-[#172B4D]/50 backdrop-blur-[1px]"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <aside className="relative z-10 w-[260px] max-w-[85vw] h-full shadow-2xl">
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}

      {/* Right Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar (68-72px spec -> 70px) */}
        <header className="sticky top-0 z-20 flex h-[70px] items-center justify-between gap-4 border-b border-[#E2E8F0] bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg p-2 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#172B4D] md:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Breadcrumb */}
            <nav aria-label="Breadcrumb" className="hidden sm:flex items-center gap-1.5 text-[13px] min-w-0">
              <Link
                to="/dashboard"
                className="font-medium text-[#64748B] hover:text-[#2563EB] transition-colors"
              >
                Expensio
              </Link>
              {breadcrumbs.map((crumb, index) => {
                const isLast = index === breadcrumbs.length - 1;
                return (
                  <React.Fragment key={crumb.path}>
                    <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#94A3B8]" />
                    {isLast ? (
                      <span className="truncate font-semibold text-[#172B4D]">
                        {crumb.label}
                      </span>
                    ) : (
                      <Link
                        to={crumb.path}
                        className="truncate font-medium text-[#64748B] hover:text-[#2563EB]"
                      >
                        {crumb.label}
                      </Link>
                    )}
                  </React.Fragment>
                );
              })}
            </nav>
          </div>

          {/* Search + Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            <form onSubmit={handleSearchSubmit} className="hidden xl:block relative w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search expenses, invoices..."
                className="h-10 w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] pl-9 pr-3 text-[13px] text-[#172B4D] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
              />
            </form>

            {/* Multi-currency Toggle */}
            <div
              className="hidden sm:inline-flex items-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-0.5 text-[12px] font-semibold"
              role="group"
              aria-label="Display currency"
            >
              {(['VND', 'USD'] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setCurrency(code)}
                  className={cn(
                    'rounded-md px-2.5 py-1 transition-colors cursor-pointer',
                    currency === code
                      ? 'bg-[#2563EB] text-white shadow-xs'
                      : 'text-[#64748B] hover:text-[#172B4D]'
                  )}
                >
                  {code}
                </button>
              ))}
            </div>

            {/* Phase 1 Role Preview Switcher */}
            <div className="hidden lg:flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#EFF6FF]/60 px-2.5 py-1">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-[#2563EB]">
                Role:
              </span>
              <select
                aria-label="Preview user role"
                value={user.role}
                onChange={(e) => {
                  const nextRole = e.target.value as UserRole;
                  setRole(nextRole);
                  toast.info(`Switched preview role to ${ROLE_LABELS[nextRole]}`);
                }}
                className="bg-transparent text-[12px] font-semibold text-[#172B4D] focus:outline-none cursor-pointer"
              >
                {ALL_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {ROLE_LABELS[r]}
                  </option>
                ))}
              </select>
            </div>

            {/* Help / Support */}
            <button
              type="button"
              onClick={() =>
                toast.info('Expensio Help Center & API Documentation')
              }
              aria-label="Help and support"
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#64748B] transition-colors hover:bg-[#F8FAFC] hover:text-[#172B4D] cursor-pointer"
            >
              <HelpCircle className="h-[18px] w-[18px]" />
            </button>

            {/* Notifications */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                aria-label="Notifications"
                className="relative flex h-10 w-10 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#64748B] transition-colors hover:bg-[#F8FAFC] hover:text-[#172B4D] cursor-pointer"
              >
                <Bell className="h-[18px] w-[18px]" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-[#DC5252] px-1 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 top-full z-40 mt-2 w-80 rounded-xl border border-[#E2E8F0] bg-white shadow-xl">
                  <div className="flex items-center justify-between border-b border-[#E2E8F0] px-4 py-3">
                    <span className="text-[14px] font-semibold text-[#172B4D]">
                      Notifications
                    </span>
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="text-[12px] font-medium text-[#2563EB] hover:underline cursor-pointer"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="divide-y divide-[#E2E8F0] max-h-72 overflow-y-auto">
                    {notifications.map((item) => (
                      <div
                        key={item.id}
                        className={cn(
                          'px-4 py-3 transition-colors hover:bg-[#F8FAFC]',
                          item.unread && 'bg-[#EFF6FF]/45'
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-[13px] font-semibold text-[#172B4D]">
                            {item.title}
                          </p>
                          <span className="text-[11px] text-[#64748B]">
                            {item.timestamp}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[12px] text-[#64748B]">
                          {item.description}
                        </p>
                      </div>
                    ))}
                  </div>
                  <div className="border-t border-[#E2E8F0] p-2">
                    <Link
                      to="/notifications"
                      onClick={() => setNotifOpen(false)}
                      className="block rounded-lg py-2 text-center text-[13px] font-medium text-[#2563EB] hover:bg-[#EFF6FF]"
                    >
                      View all notifications
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* User Avatar & Dropdown */}
            <div className="relative" ref={userMenuRef}>
              <button
                type="button"
                onClick={() => setUserMenuOpen((prev) => !prev)}
                className="flex items-center gap-2.5 rounded-lg border border-[#E2E8F0] bg-white py-1.5 pl-1.5 pr-2.5 transition-colors hover:bg-[#F8FAFC] cursor-pointer"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#163A63] text-[12px] font-bold text-white">
                  {user.avatarInitials}
                </div>
                <div className="hidden md:block text-left leading-tight">
                  <p className="text-[13px] font-semibold text-[#172B4D]">
                    {user.fullName}
                  </p>
                  <p className="text-[11px] text-[#64748B]">
                    {ROLE_LABELS[user.role]}
                  </p>
                </div>
                <ChevronDown className="h-4 w-4 text-[#64748B]" />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 top-full z-40 mt-2 w-56 rounded-xl border border-[#E2E8F0] bg-white py-1.5 shadow-xl">
                  <div className="border-b border-[#E2E8F0] px-4 py-2.5">
                    <p className="text-[13px] font-semibold text-[#172B4D]">
                      {user.fullName}
                    </p>
                    <p className="truncate text-[12px] text-[#64748B]">
                      {user.email}
                    </p>
                  </div>

                  <Link
                    to="/profile"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-[13px] text-[#172B4D] hover:bg-[#F8FAFC]"
                  >
                    <UserIcon className="h-4 w-4 text-[#64748B]" />
                    <span>My Profile</span>
                  </Link>

                  <Link
                    to="/settings"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-[13px] text-[#172B4D] hover:bg-[#F8FAFC]"
                  >
                    <Settings className="h-4 w-4 text-[#64748B]" />
                    <span>Account Settings</span>
                  </Link>

                  <div className="my-1 border-t border-[#E2E8F0]" />

                  <button
                    type="button"
                    onClick={() => {
                      setUserMenuOpen(false);
                      toast.success('Signed out successfully');
                      navigate('/login');
                    }}
                    className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-[13px] font-medium text-[#DC5252] hover:bg-[#FEF2F2] cursor-pointer"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Content Area (max-width 1440px, spacing 24-32px) */}
        <main className="relative flex-1 w-full max-w-[1440px] mx-auto p-6 lg:p-8">
          <Suspense fallback={null}>
            <ThreeDBackground variant="dashboard" skipOnMobile />
          </Suspense>
          <div className="relative z-[1]">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};
