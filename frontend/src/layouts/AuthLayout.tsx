import React, { Suspense, lazy } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ShieldCheck, Cloud, FileText } from 'lucide-react';
import { ExpensioLogo } from '@/components/brand/ExpensioLogo';

const FloatingFinanceObjects = lazy(
  () => import('@/components/three/FloatingFinanceObjects')
);

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

const HIGHLIGHTS = [
  {
    icon: FileText,
    title: 'Smart Invoice OCR',
    description: 'Automatically extract vendor, tax code, and totals via Amazon Textract.',
  },
  {
    icon: CheckCircle2,
    title: 'Streamlined Approvals',
    description: 'Role-based review queues with clear audit trail and rejection reasons.',
  },
  {
    icon: ShieldCheck,
    title: 'Multi-tenant Security',
    description: 'Strict company isolation with private encrypted S3 document storage.',
  },
];

export const AuthLayout: React.FC<AuthLayoutProps> = ({
  title,
  subtitle,
  children,
}) => (
  <div className="min-h-screen grid lg:grid-cols-12 bg-[#F5F7FB]">
    {/* Left Navy Brand Panel */}
    <aside className="hidden lg:flex lg:col-span-5 xl:col-span-5 flex-col justify-between bg-[#163A63] p-10 xl:p-12 text-white relative overflow-hidden">
      <Suspense fallback={null}>
        <FloatingFinanceObjects theme="navy" includeBackground />
      </Suspense>
      <div
        className="pointer-events-none absolute inset-0 opacity-15"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 20%, #2563EB 0%, transparent 50%), radial-gradient(circle at 80% 85%, #0EA5E9 0%, transparent 45%)',
        }}
      />

      <div className="relative z-10">
        <Link to="/" className="inline-flex">
          <ExpensioLogo variant="light" showTagline />
        </Link>

        <div className="mt-14 max-w-md">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[12px] font-medium text-blue-100">
            <Cloud className="h-3.5 w-3.5 text-[#0EA5E9]" />
            <span>Cloud-based Expense & Invoice SaaS</span>
          </div>

          <h2 className="mt-5 text-[30px] font-bold leading-tight tracking-tight text-white">
            Manage Expenses Smarter. Work Better.
          </h2>
          <p className="mt-3 text-[14px] leading-relaxed text-blue-100/80">
            An intelligent expense and invoice management platform that helps
            businesses track spending, automate invoice processing, and simplify
            approval workflows.
          </p>
        </div>

        <div className="mt-10 space-y-5 max-w-md">
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-start gap-3.5 rounded-xl border border-white/10 bg-white/5 p-4"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#2563EB]/30 text-blue-200">
                  <Icon className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h3 className="text-[14px] font-semibold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-0.5 text-[13px] text-blue-100/75">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-6 text-[12px] text-blue-100/65">
        <span>Expensio – Cloud Expense & Invoice System</span>
        <span>v1.0</span>
      </div>
    </aside>

    {/* Right Form Panel */}
    <main className="lg:col-span-7 flex flex-col justify-center px-5 py-10 sm:px-10">
      <div className="mx-auto w-full max-w-[460px]">
        <div className="mb-8 flex items-center justify-between lg:hidden">
          <Link to="/">
            <ExpensioLogo variant="dark" />
          </Link>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 sm:p-8 shadow-[0_2px_10px_rgba(23,43,77,0.05)]">
          <div className="mb-6">
            <h1 className="text-[24px] font-bold tracking-tight text-[#172B4D]">
              {title}
            </h1>
            <p className="mt-1.5 text-[14px] text-[#64748B]">{subtitle}</p>
          </div>
          {children}
        </div>
      </div>
    </main>
  </div>
);
