import React, { useState } from 'react';
import {
  Bell,
  Building2,
  CheckCircle2,
  FileCheck,
  Save,
  Settings as SettingsIcon,
  ShieldCheck,
} from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/layout/PageHeader';
import {
  Badge,
  Button,
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Select,
} from '@/components/ui';
import { useApp } from '@/contexts/AppContext';

type SettingsTab =
  | 'company'
  | 'general'
  | 'policies'
  | 'approval'
  | 'notifications';

const TABS: { key: SettingsTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: 'company', label: 'Company Profile', icon: Building2 },
  { key: 'general', label: 'General Settings', icon: SettingsIcon },
  { key: 'policies', label: 'Expense Policies', icon: FileCheck },
  { key: 'approval', label: 'Approval Settings', icon: ShieldCheck },
  { key: 'notifications', label: 'Notification Preferences', icon: Bell },
];

export const SettingsPage: React.FC = () => {
  const { activeCompany, currency, setCurrency } = useApp();
  const [activeTab, setActiveTab] = useState<SettingsTab>('company');

  const [companyName, setCompanyName] = useState(activeCompany.name);
  const [companyEmail, setCompanyEmail] = useState('finance@techviet.vn');
  const [companyPhone, setCompanyPhone] = useState('+84 28 3822 1234');
  const [taxCode, setTaxCode] = useState('0312345678');
  const [address, setAddress] = useState('District 1, Ho Chi Minh City');

  const [requireReceipt, setRequireReceipt] = useState(true);
  const [autoFlagDuplicate, setAutoFlagDuplicate] = useState(true);
  const [maxSingleExpense, setMaxSingleExpense] = useState('50000000');

  const [notifApproved, setNotifApproved] = useState(true);
  const [notifOcr, setNotifOcr] = useState(true);
  const [notifBudget, setNotifBudget] = useState(true);

  const handleSave = () => {
    toast.success('Workspace settings saved');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Company Settings"
        subtitle={`Configure tenant profile, expense policies, approval rules, and alerts for ${activeCompany.name}.`}
        primaryAction={
          <Button leftIcon={<Save className="h-4 w-4" />} onClick={handleSave}>
            Save Settings
          </Button>
        }
      />

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#E2E8F0] pb-3">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const selected = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-[13.5px] font-medium transition-colors cursor-pointer ${
                selected
                  ? 'bg-[#2563EB] text-white shadow-xs'
                  : 'bg-white border border-[#E2E8F0] text-[#64748B] hover:text-[#172B4D]'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeTab === 'company' && (
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Company Profile</CardTitle>
              <CardDescription>
                Legal entity details displayed on exported financial reports.
              </CardDescription>
            </div>
            <Badge tone="primary">{activeCompany.plan} Plan</Badge>
          </CardHeader>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Company Name"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
            />
            <Input
              label="Company Email"
              type="email"
              value={companyEmail}
              onChange={(e) => setCompanyEmail(e.target.value)}
            />
            <Input
              label="Company Phone"
              value={companyPhone}
              onChange={(e) => setCompanyPhone(e.target.value)}
            />
            <Input
              label="Tax Code"
              value={taxCode}
              onChange={(e) => setTaxCode(e.target.value)}
            />
            <div className="sm:col-span-2">
              <Input
                label="Business Address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>
          </div>
        </Card>
      )}

      {activeTab === 'general' && (
        <Card>
          <CardHeader>
            <div>
              <CardTitle>General Settings</CardTitle>
              <CardDescription>
                Default currency, fiscal calendar, and display formats.
              </CardDescription>
            </div>
          </CardHeader>

          <div className="grid gap-4 sm:grid-cols-3">
            <Select
              label="Default Currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as 'VND' | 'USD')}
              options={[
                { label: 'Vietnamese Dong (VND)', value: 'VND' },
                { label: 'US Dollar (USD)', value: 'USD' },
              ]}
            />
            <Select
              label="Fiscal Year Start"
              defaultValue="january"
              options={[
                { label: 'January', value: 'january' },
                { label: 'April', value: 'april' },
                { label: 'July', value: 'july' },
              ]}
            />
            <Select
              label="Date Format"
              defaultValue="MMM DD, YYYY"
              options={[
                { label: 'MMM DD, YYYY (Dec 08, 2026)', value: 'MMM DD, YYYY' },
                { label: 'DD/MM/YYYY (08/12/2026)', value: 'DD/MM/YYYY' },
              ]}
            />
          </div>
        </Card>
      )}

      {activeTab === 'policies' && (
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Expense Policies</CardTitle>
              <CardDescription>
                Control receipt attachments, spending thresholds, and duplicate detection.
              </CardDescription>
            </div>
          </CardHeader>

          <div className="space-y-4">
            <div className="max-w-sm">
              <Input
                label={`Maximum Single Expense (${currency})`}
                type="number"
                value={maxSingleExpense}
                onChange={(e) => setMaxSingleExpense(e.target.value)}
                helperText="Requests exceeding this limit require additional admin verification."
              />
            </div>

            <label className="flex items-center justify-between rounded-xl border border-[#E2E8F0] p-4 cursor-pointer">
              <div>
                <p className="text-[14px] font-semibold text-[#172B4D]">
                  Require invoice/receipt attachment on submission
                </p>
                <p className="text-[13px] text-[#64748B]">
                  Employees cannot submit expenses without uploading a valid file to S3.
                </p>
              </div>
              <input
                type="checkbox"
                checked={requireReceipt}
                onChange={(e) => setRequireReceipt(e.target.checked)}
                className="h-4.5 w-4.5 rounded border-[#CBD5E1] text-[#2563EB]"
              />
            </label>

            <label className="flex items-center justify-between rounded-xl border border-[#E2E8F0] p-4 cursor-pointer">
              <div>
                <p className="text-[14px] font-semibold text-[#172B4D]">
                  Flag potential duplicate invoices automatically
                </p>
                <p className="text-[13px] text-[#64748B]">
                  Matches tenant, invoice number, invoice date, and merchant for accountant review.
                </p>
              </div>
              <input
                type="checkbox"
                checked={autoFlagDuplicate}
                onChange={(e) => setAutoFlagDuplicate(e.target.checked)}
                className="h-4.5 w-4.5 rounded border-[#CBD5E1] text-[#2563EB]"
              />
            </label>
          </div>
        </Card>
      )}

      {activeTab === 'approval' && (
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Approval Settings</CardTitle>
              <CardDescription>
                Workflow guardrails enforced across all department managers.
              </CardDescription>
            </div>
          </CardHeader>

          <div className="space-y-3">
            {[
              {
                title: 'Block self-approval by expense requester',
                desc: 'Employees and managers cannot approve their own expense submissions.',
              },
              {
                title: 'Mandatory rejection reason',
                desc: 'Approvers must enter a written reason before rejecting any expense request.',
              },
              {
                title: 'Department-scoped manager queue',
                desc: 'Managers only see and approve requests within their assigned department.',
              },
            ].map((rule) => (
              <div
                key={rule.title}
                className="flex items-start justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4"
              >
                <div>
                  <p className="text-[14px] font-semibold text-[#172B4D]">
                    {rule.title}
                  </p>
                  <p className="text-[13px] text-[#64748B]">{rule.desc}</p>
                </div>
                <Badge tone="success">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Enforced
                </Badge>
              </div>
            ))}
          </div>
        </Card>
      )}

      {activeTab === 'notifications' && (
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Notification Preferences</CardTitle>
              <CardDescription>
                Choose which workspace events generate real-time notifications.
              </CardDescription>
            </div>
          </CardHeader>

          <div className="space-y-3">
            <label className="flex items-center justify-between rounded-xl border border-[#E2E8F0] p-4 cursor-pointer">
              <div>
                <p className="text-[14px] font-semibold text-[#172B4D]">
                  Expense status updates (Approved / Rejected / Pending)
                </p>
                <p className="text-[13px] text-[#64748B]">
                  Notify employees and managers on workflow transitions.
                </p>
              </div>
              <input
                type="checkbox"
                checked={notifApproved}
                onChange={(e) => setNotifApproved(e.target.checked)}
                className="h-4.5 w-4.5 rounded border-[#CBD5E1] text-[#2563EB]"
              />
            </label>

            <label className="flex items-center justify-between rounded-xl border border-[#E2E8F0] p-4 cursor-pointer">
              <div>
                <p className="text-[14px] font-semibold text-[#172B4D]">
                  Invoice OCR extraction completed or failed
                </p>
                <p className="text-[13px] text-[#64748B]">
                  Alert accountants when Amazon Textract finishes or needs manual review.
                </p>
              </div>
              <input
                type="checkbox"
                checked={notifOcr}
                onChange={(e) => setNotifOcr(e.target.checked)}
                className="h-4.5 w-4.5 rounded border-[#CBD5E1] text-[#2563EB]"
              />
            </label>

            <label className="flex items-center justify-between rounded-xl border border-[#E2E8F0] p-4 cursor-pointer">
              <div>
                <p className="text-[14px] font-semibold text-[#172B4D]">
                  Budget threshold warning (75%+)
                </p>
                <p className="text-[13px] text-[#64748B]">
                  Alert Company Admin when a department crosses 75% monthly budget utilization.
                </p>
              </div>
              <input
                type="checkbox"
                checked={notifBudget}
                onChange={(e) => setNotifBudget(e.target.checked)}
                className="h-4.5 w-4.5 rounded border-[#CBD5E1] text-[#2563EB]"
              />
            </label>
          </div>
        </Card>
      )}
    </div>
  );
};
