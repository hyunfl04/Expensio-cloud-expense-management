import React, { Suspense, lazy, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Cloud,
  FileCheck2,
  FileSearch,
  Lock,
  Menu,
  Receipt,
  ScanLine,
  ShieldCheck,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import { ExpensioLogo } from '@/components/brand/ExpensioLogo';
import { Button, StatusBadge } from '@/components/ui';
import {
  InvoiceScanAnimation,
  MotionWrapper,
  ParallaxContainer,
  ThreeDCard,
} from '@/components/three';

const FloatingFinanceObjects = lazy(
  () => import('@/components/three/FloatingFinanceObjects')
);

const KEY_BENEFITS = [
  {
    icon: Receipt,
    title: 'Expense Tracking',
    description:
      'Capture employee reimbursement claims by category, department, and currency with full draft-to-approval visibility.',
    tone: 'bg-[#EFF6FF] text-[#2563EB]',
  },
  {
    icon: ScanLine,
    title: 'Smart Invoice OCR',
    description:
      'Upload receipts to private cloud storage and extract vendor, invoice number, tax, and totals via Amazon Textract.',
    tone: 'bg-[#F0F9FF] text-[#0EA5E9]',
  },
  {
    icon: CheckCircle2,
    title: 'Approval Workflow',
    description:
      'Route expense requests directly to department managers with one-click approval, mandatory rejection reasons, and audit logs.',
    tone: 'bg-[#ECFDF5] text-[#16A36A]',
  },
  {
    icon: BarChart3,
    title: 'Financial Reports',
    description:
      'Monitor monthly spending trends, department budget utilization, and export clean PDF or Excel statements.',
    tone: 'bg-[#FFFBEB] text-[#F59E0B]',
  },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Create Expense',
    description:
      'Employees enter expense title, category, amount (VND/USD), date, and attach the supporting receipt.',
  },
  {
    step: '02',
    title: 'Scan Invoice',
    description:
      'Expensio stores the file securely on Amazon S3 and runs OCR extraction to pre-fill invoice fields.',
  },
  {
    step: '03',
    title: 'Get Approval',
    description:
      'Managers review the request and receipt side-by-side, then approve or reject with documented feedback.',
  },
  {
    step: '04',
    title: 'Generate Reports',
    description:
      'Accountants verify extracted tax records, track department budgets, and export audit-ready reports.',
  },
];

const SECURITY_PILLARS = [
  {
    icon: Lock,
    title: 'Secure Authentication',
    description:
      'Bcrypt password hashing, short-lived JWT sessions, and validated tenant onboarding.',
  },
  {
    icon: UserCheck,
    title: 'Role-based Access',
    description:
      'Strict RBAC enforcement across Employee, Manager, Accountant, and Company Admin scopes.',
  },
  {
    icon: ShieldCheck,
    title: 'Private Document Storage',
    description:
      'Private Amazon S3 buckets with time-limited presigned URLs and server-side ownership checks.',
  },
  {
    icon: Cloud,
    title: 'Cloud Infrastructure',
    description:
      'Isolated VPC networking, private RDS PostgreSQL database, and CloudWatch audit monitoring.',
  },
];

export const LandingPage: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [previewTab, setPreviewTab] = useState<'dashboard' | 'ocr'>('dashboard');

  return (
    <div className="min-h-screen bg-[#F5F7FB] text-[#172B4D]">
      {/* Section 1 – Navbar */}
      <header className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between px-5 sm:px-8">
          <Link to="/" className="inline-flex items-center">
            <ExpensioLogo variant="dark" />
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-[14px] font-medium text-[#64748B]">
            <a href="#features" className="hover:text-[#2563EB] transition-colors">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-[#2563EB] transition-colors">
              How It Works
            </a>
            <a href="#benefits" className="hover:text-[#2563EB] transition-colors">
              Benefits
            </a>
            <a href="#contact" className="hover:text-[#2563EB] transition-colors">
              Contact
            </a>
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <Link to="/login">
              <Button variant="ghost">Login</Button>
            </Link>
            <Link to="/register">
              <Button rightIcon={<ArrowRight className="h-4 w-4" />}>
                Get Started
              </Button>
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="rounded-lg p-2 text-[#64748B] hover:bg-[#F1F5F9] md:hidden cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="border-t border-[#E2E8F0] bg-white px-5 py-4 space-y-3 md:hidden">
            <div className="flex flex-col space-y-2.5 text-[14px] font-medium text-[#172B4D]">
              <a
                href="#features"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1 hover:text-[#2563EB]"
              >
                Features
              </a>
              <a
                href="#how-it-works"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1 hover:text-[#2563EB]"
              >
                How It Works
              </a>
              <a
                href="#benefits"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1 hover:text-[#2563EB]"
              >
                Benefits
              </a>
              <a
                href="#contact"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1 hover:text-[#2563EB]"
              >
                Contact
              </a>
            </div>
            <div className="flex flex-col gap-2.5 pt-2 border-t border-[#E2E8F0]">
              <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                <Button variant="outline" className="w-full">
                  Login
                </Button>
              </Link>
              <Link to="/register" onClick={() => setMobileMenuOpen(false)}>
                <Button className="w-full">Get Started</Button>
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Section 2 – Hero */}
      <section className="relative overflow-hidden border-b border-[#E2E8F0] bg-gradient-to-b from-white via-[#F8FAFF] to-[#F5F7FB]">
        <Suspense fallback={null}>
          <FloatingFinanceObjects theme="light" includeBackground />
        </Suspense>
        <div className="relative z-[1] mx-auto grid max-w-[1440px] items-center gap-12 px-5 py-16 sm:px-8 lg:grid-cols-12 lg:py-22">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#2563EB]/20 bg-[#EFF6FF] px-3.5 py-1.5 text-[12.5px] font-semibold text-[#2563EB]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Simplify Expenses. Empower Decisions.</span>
            </div>

            <h1 className="text-[34px] sm:text-[44px] font-bold leading-[1.15] tracking-tight text-[#172B4D]">
              Manage Expenses Smarter.{' '}
              <span className="text-[#2563EB]">Work Better.</span>
            </h1>

            <p className="max-w-xl text-[16px] leading-relaxed text-[#64748B]">
              An intelligent expense and invoice management platform that helps
              businesses track spending, automate invoice processing, and simplify
              approval workflows.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link to="/register">
                <Button size="lg" rightIcon={<ArrowRight className="h-4 w-4" />}>
                  Get Started
                </Button>
              </Link>
              <a href="#features">
                <Button size="lg" variant="outline">
                  Explore Features
                </Button>
              </a>
              <Link to="/dashboard">
                <Button size="lg" variant="ghost">
                  Live Workspace Demo
                </Button>
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-3 text-[13px] text-[#64748B]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#16A36A]" />
                Multi-tenant isolation
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#16A36A]" />
                Amazon Textract OCR
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#16A36A]" />
                VND & USD support
              </span>
            </div>
          </div>

          {/* Right Laptop Dashboard Mockup */}
          <ParallaxContainer className="lg:col-span-6">
            <div className="mx-auto max-w-[620px]">
              <div className="rounded-t-2xl border-[6px] border-[#163A63] bg-white shadow-2xl overflow-hidden">
                {/* Browser Top Bar */}
                <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#163A63] px-4 py-2.5 text-white">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#DC5252]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#F59E0B]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#16A36A]" />
                  </div>
                  <div className="rounded-md bg-white/10 px-3 py-0.5 text-[11px] text-blue-100">
                    app.expensio.cloud/dashboard
                  </div>
                  <span className="text-[11px] font-medium text-blue-200">
                    Role: Manager
                  </span>
                </div>

                {/* Mini App UI */}
                <div className="grid grid-cols-12 bg-[#F5F7FB] min-h-[330px]">
                  <div className="col-span-3 bg-[#163A63] p-3 text-white space-y-2">
                    <div className="text-[12px] font-bold tracking-tight pb-2 border-b border-white/10">
                      Expensio
                    </div>
                    {['Dashboard', 'My Expenses', 'Invoices', 'Approvals', 'Reports'].map(
                      (item, idx) => (
                        <div
                          key={item}
                          className={`rounded-md px-2 py-1.5 text-[11px] font-medium ${
                            idx === 0
                              ? 'bg-[#2563EB] text-white'
                              : 'text-blue-100/75'
                          }`}
                        >
                          {item}
                        </div>
                      )
                    )}
                  </div>

                  <div className="col-span-9 p-4 space-y-3.5">
                    <div className="grid grid-cols-3 gap-2.5">
                      <div className="rounded-lg border border-[#E2E8F0] bg-white p-2.5">
                        <p className="text-[10px] text-[#64748B]">Total Expenses</p>
                        <p className="mt-1 text-[14px] font-bold text-[#172B4D]">
                          45.680.000 ₫
                        </p>
                      </div>
                      <div className="rounded-lg border border-[#E2E8F0] bg-white p-2.5">
                        <p className="text-[10px] text-[#64748B]">Approved</p>
                        <p className="mt-1 text-[14px] font-bold text-[#16A36A]">
                          33.330.000 ₫
                        </p>
                      </div>
                      <div className="rounded-lg border border-[#E2E8F0] bg-white p-2.5">
                        <p className="text-[10px] text-[#64748B]">Pending</p>
                        <p className="mt-1 text-[14px] font-bold text-[#F59E0B]">
                          12.350.000 ₫
                        </p>
                      </div>
                    </div>

                    {/* Mini Spending Bar Chart */}
                    <div className="rounded-lg border border-[#E2E8F0] bg-white p-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[11px] font-semibold text-[#172B4D]">
                          Monthly Spending Trend
                        </span>
                        <span className="text-[10px] font-medium text-[#16A36A]">
                          +12.4% verified
                        </span>
                      </div>
                      <div className="flex items-end gap-2 h-20 pt-2">
                        {[42, 58, 48, 72, 65, 88, 78].map((h, i) => (
                          <div
                            key={i}
                            className="flex-1 rounded-t bg-[#2563EB]/85"
                            style={{ height: `${h}%` }}
                          />
                        ))}
                      </div>
                    </div>

                    {/* Mini Approval Queue */}
                    <div className="rounded-lg border border-[#E2E8F0] bg-white p-3 space-y-2">
                      <span className="text-[11px] font-semibold text-[#172B4D]">
                        Recent Approval Queue
                      </span>
                      {[
                        { name: 'Client Travel', amount: '$450.00', status: 'pending' as const },
                        { name: 'AWS Cloud Hosting', amount: '$250.00', status: 'approved' as const },
                      ].map((row) => (
                        <div
                          key={row.name}
                          className="flex items-center justify-between text-[11px] border-t border-[#F1F5F9] pt-1.5"
                        >
                          <span className="font-medium text-[#172B4D]">{row.name}</span>
                          <span className="text-[#64748B]">{row.amount}</span>
                          <StatusBadge status={row.status} showIcon={false} className="py-0.5 px-2 text-[10px]" />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              {/* Laptop Base */}
              <div className="mx-auto h-3.5 w-[106%] -ml-[3%] rounded-b-xl bg-[#CBD5E1] shadow-md" />
            </div>
          </ParallaxContainer>
        </div>
      </section>

      {/* Section 3 – Key Benefits */}
      <section id="benefits" className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-[12px] font-semibold uppercase tracking-wider text-[#2563EB]">
            Key Benefits
          </span>
          <h2 className="mt-2 text-[28px] sm:text-[32px] font-bold tracking-tight text-[#172B4D]">
            Everything finance teams and employees need
          </h2>
          <p className="mt-2.5 text-[15px] text-[#64748B]">
            Replace scattered spreadsheets and lost email receipts with one
            role-aware expense workspace.
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {KEY_BENEFITS.map((item, index) => {
            const Icon = item.icon;
            return (
              <MotionWrapper key={item.title} delay={index * 0.06}>
              <ThreeDCard>
              <div
                className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-xs transition-shadow hover:shadow-md"
              >
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${item.tone}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-[16px] font-semibold text-[#172B4D]">
                  {item.title}
                </h3>
                <p className="mt-2 text-[14px] leading-relaxed text-[#64748B]">
                  {item.description}
                </p>
              </div>
              </ThreeDCard>
              </MotionWrapper>
            );
          })}
        </div>
      </section>

      {/* Section 4 – How It Works */}
      <section id="how-it-works" className="border-y border-[#E2E8F0] bg-white">
        <div className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:py-20">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-[12px] font-semibold uppercase tracking-wider text-[#2563EB]">
              How It Works
            </span>
            <h2 className="mt-2 text-[28px] sm:text-[32px] font-bold tracking-tight text-[#172B4D]">
              From receipt upload to audit-ready reports in 4 steps
            </h2>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS.map((item, index) => (
              <MotionWrapper key={item.step} delay={index * 0.06}>
              <div
                className="relative overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-6"
              >
                {item.step === '02' && (
                  <InvoiceScanAnimation compact active className="rounded-xl" />
                )}
                <span className="relative z-[1] inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#163A63] text-[13px] font-bold text-white">
                  {item.step}
                </span>
                <h3 className="relative z-[1] mt-4 text-[16px] font-semibold text-[#172B4D]">
                  {item.title}
                </h3>
                <p className="relative z-[1] mt-2 text-[14px] leading-relaxed text-[#64748B]">
                  {item.description}
                </p>
              </div>
              </MotionWrapper>
            ))}
          </div>
        </div>
      </section>

      {/* Section 5 – Product Preview */}
      <section id="features" className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:py-20">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="text-[12px] font-semibold uppercase tracking-wider text-[#2563EB]">
              Product Preview
            </span>
            <h2 className="mt-2 text-[28px] sm:text-[32px] font-bold tracking-tight text-[#172B4D]">
              Designed for clarity across every role
            </h2>
          </div>

          <div className="inline-flex rounded-lg border border-[#E2E8F0] bg-white p-1">
            <button
              type="button"
              onClick={() => setPreviewTab('dashboard')}
              className={`rounded-md px-4 py-2 text-[13px] font-semibold transition-colors cursor-pointer ${
                previewTab === 'dashboard'
                  ? 'bg-[#2563EB] text-white'
                  : 'text-[#64748B] hover:text-[#172B4D]'
              }`}
            >
              Role Dashboard
            </button>
            <button
              type="button"
              onClick={() => setPreviewTab('ocr')}
              className={`rounded-md px-4 py-2 text-[13px] font-semibold transition-colors cursor-pointer ${
                previewTab === 'ocr'
                  ? 'bg-[#2563EB] text-white'
                  : 'text-[#64748B] hover:text-[#172B4D]'
              }`}
            >
              OCR Invoice Review
            </button>
          </div>
        </div>

        <div className="mt-8 rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm">
          {previewTab === 'dashboard' ? (
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="lg:col-span-4 space-y-4">
                <h3 className="text-[18px] font-semibold text-[#172B4D]">
                  4 Dedicated Role Dashboards
                </h3>
                <p className="text-[14px] text-[#64748B]">
                  Employees track claims, Managers review team queues, Accountants
                  verify invoices, and Company Admins monitor department budgets.
                </p>
                <ul className="space-y-2.5 text-[13.5px] text-[#172B4D]">
                  {[
                    'Employee: My Spending Trend & Quick Actions',
                    'Manager: Pending Approval Queue & Team Spend',
                    'Accountant: OCR Status & Verification Pipeline',
                    'Company Admin: Budget Utilization & Audit Logs',
                  ].map((line) => (
                    <li key={line} className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#16A36A]" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
                <Link to="/dashboard" className="inline-block pt-2">
                  <Button rightIcon={<ArrowRight className="h-4 w-4" />}>
                    Try Interactive Role Switcher
                  </Button>
                </Link>
              </div>

              <div className="lg:col-span-8 rounded-xl border border-[#E2E8F0] bg-[#F5F7FB] p-5 space-y-4">
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
                    <p className="text-[12px] text-[#64748B]">Marketing Budget</p>
                    <p className="mt-1 text-[18px] font-bold text-[#172B4D]">
                      $7,500 / $10,000
                    </p>
                    <div className="mt-2.5 h-2 rounded-full bg-[#E2E8F0]">
                      <div className="h-2 w-3/4 rounded-full bg-[#2563EB]" />
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
                    <p className="text-[12px] text-[#64748B]">Pending Approvals</p>
                    <p className="mt-1 text-[18px] font-bold text-[#F59E0B]">
                      14 Requests
                    </p>
                    <p className="mt-2 text-[12px] text-[#64748B]">
                      Avg. review time: 4.2 hrs
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
                    <p className="text-[12px] text-[#64748B]">Verified Invoices</p>
                    <p className="mt-1 text-[18px] font-bold text-[#16A36A]">
                      96.4% OCR Match
                    </p>
                    <p className="mt-2 text-[12px] text-[#64748B]">
                      Amazon Textract active
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="lg:col-span-6 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#172B4D]">
                    <FileSearch className="h-4 w-4 text-[#2563EB]" />
                    Document Preview (S3 Presigned)
                  </span>
                  <StatusBadge status="processing" />
                </div>
                <div className="relative overflow-hidden rounded-lg border border-dashed border-[#CBD5E1] bg-white p-6 text-left space-y-2">
                  <InvoiceScanAnimation active compact />
                  <p className="text-[14px] font-bold text-[#163A63]">ABC STORE</p>
                  <p className="text-[12px] text-[#64748B]">
                    Invoice No: INV-001 · Date: Dec 08, 2026
                  </p>
                  <div className="border-t border-[#E2E8F0] pt-2 text-[12px] space-y-1">
                    <div className="flex justify-between">
                      <span>Subtotal</span>
                      <span>$230.00</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Tax (VAT)</span>
                      <span>$20.00</span>
                    </div>
                    <div className="flex justify-between font-bold text-[#172B4D]">
                      <span>Total</span>
                      <span>$250.00</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#172B4D]">
                    <FileCheck2 className="h-4 w-4 text-[#16A36A]" />
                    Extracted OCR Data
                  </span>
                  <StatusBadge status="needs_review" />
                </div>
                <div className="grid grid-cols-2 gap-3 text-[13px]">
                  {[
                    ['Merchant', 'ABC Store'],
                    ['Invoice Number', 'INV-001'],
                    ['Tax Code', '0123456789'],
                    ['Invoice Date', 'Dec 08, 2026'],
                    ['Subtotal', '$230.00'],
                    ['Total Amount', '$250.00'],
                  ].map(([k, v]) => (
                    <div key={k} className="rounded-lg border border-[#E2E8F0] px-3 py-2">
                      <p className="text-[11px] text-[#64748B]">{k}</p>
                      <p className="font-semibold text-[#172B4D]">{v}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Section 6 – Security */}
      <section className="border-t border-[#E2E8F0] bg-[#163A63] text-white">
        <div className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:py-20">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-[12px] font-semibold uppercase tracking-wider text-[#0EA5E9]">
              Enterprise-Grade Architecture
            </span>
            <h2 className="mt-2 text-[28px] sm:text-[32px] font-bold tracking-tight text-white">
              Built with multi-tenant security from day one
            </h2>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {SECURITY_PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-xl border border-white/15 bg-white/8 p-6"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#2563EB] text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-[16px] font-semibold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-blue-100/80">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 7 – CTA & Footer */}
      <section id="contact" className="bg-white border-b border-[#E2E8F0]">
        <div className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 text-center">
          <h2 className="text-[28px] sm:text-[34px] font-bold tracking-tight text-[#172B4D]">
            Take Control of Your Business Expenses.
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-[15px] text-[#64748B]">
            Create your company tenant in minutes and streamline expense requests,
            OCR invoice verification, and team approvals.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
            <Link to="/register">
              <Button size="lg" rightIcon={<ArrowRight className="h-4 w-4" />}>
                Register Company
              </Button>
            </Link>
            <Link to="/login">
              <Button size="lg" variant="outline">
                Sign In to Workspace
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <footer className="bg-[#F5F7FB] py-10">
        <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-6 px-5 sm:flex-row sm:px-8">
          <ExpensioLogo variant="dark" />
          <div className="flex flex-wrap items-center justify-center gap-6 text-[13px] font-medium text-[#64748B]">
            <a href="#benefits" className="hover:text-[#2563EB]">
              About
            </a>
            <a href="#features" className="hover:text-[#2563EB]">
              Features
            </a>
            <a href="#contact" className="hover:text-[#2563EB]">
              Contact
            </a>
            <Link to="/login" className="hover:text-[#2563EB]">
              Privacy Policy
            </Link>
            <Link to="/login" className="hover:text-[#2563EB]">
              Terms of Service
            </Link>
          </div>
          <p className="text-[12px] text-[#64748B]">
            © {new Date().getFullYear()} Expensio. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};
