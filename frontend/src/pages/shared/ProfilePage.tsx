import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, KeyRound, Mail, Save, User as UserIcon } from 'lucide-react';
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
} from '@/components/ui';
import { useApp } from '@/contexts/AppContext';
import { ROLE_LABELS } from '@/types';

const profileSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters.'),
  email: z.string().email('Please enter a valid work email.'),
  department: z.string().min(2, 'Department is required.'),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required.'),
    newPassword: z.string().min(8, 'New password must be at least 8 characters.'),
    confirmPassword: z.string().min(1, 'Please confirm your new password.'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'New passwords do not match.',
    path: ['confirmPassword'],
  });

type PasswordFormValues = z.infer<typeof passwordSchema>;

export const ProfilePage: React.FC = () => {
  const { user, activeCompany } = useApp();
  const [showPasswords, setShowPasswords] = useState(false);

  const profileForm = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: user.fullName,
      email: user.email,
      department: user.department,
    },
  });

  useEffect(() => {
    profileForm.reset({
      fullName: user.fullName,
      email: user.email,
      department: user.department,
    });
  }, [user, profileForm]);

  const passwordForm = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const onSaveProfile = (values: ProfileFormValues) => {
    toast.success(`Profile saved for ${values.fullName}`);
  };

  const onChangePassword = () => {
    passwordForm.reset();
    toast.success('Password updated successfully');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Profile"
        subtitle={`Manage your personal account details and security settings at ${activeCompany.name}.`}
      />

      <div className="grid gap-6 lg:grid-cols-12 items-start">
        {/* Profile Overview & Details */}
        <Card className="lg:col-span-7">
          <CardHeader>
            <div>
              <CardTitle>Profile Information</CardTitle>
              <CardDescription>
                Personal details visible across approvals and audit logs.
              </CardDescription>
            </div>
            <Badge tone="primary">{ROLE_LABELS[user.role]}</Badge>
          </CardHeader>

          <div className="mb-6 flex items-center gap-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#163A63] text-[18px] font-bold text-white">
              {user.avatarInitials}
            </div>
            <div>
              <p className="text-[16px] font-bold text-[#172B4D]">
                {user.fullName}
              </p>
              <p className="text-[13px] text-[#64748B]">
                {user.email} · {user.department}
              </p>
            </div>
          </div>

          <form
            onSubmit={profileForm.handleSubmit(onSaveProfile)}
            noValidate
            className="space-y-4"
          >
            <Input
              label="Full Name"
              requiredMark
              leftIcon={<UserIcon className="h-4 w-4" />}
              error={profileForm.formState.errors.fullName?.message}
              {...profileForm.register('fullName')}
            />
            <Input
              label="Email"
              type="email"
              requiredMark
              leftIcon={<Mail className="h-4 w-4" />}
              error={profileForm.formState.errors.email?.message}
              {...profileForm.register('email')}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Department"
                disabled
                helperText="Managed by Company Admin."
                {...profileForm.register('department')}
              />
              <Input
                label="Assigned Role"
                value={ROLE_LABELS[user.role]}
                disabled
                helperText="Role permissions are tenant-enforced."
              />
            </div>

            <div className="pt-2">
              <Button type="submit" leftIcon={<Save className="h-4 w-4" />}>
                Save Changes
              </Button>
            </div>
          </form>
        </Card>

        {/* Change Password */}
        <Card className="lg:col-span-5">
          <CardHeader>
            <div>
              <CardTitle>Change Password</CardTitle>
              <CardDescription>
                Use a strong password of at least 8 characters.
              </CardDescription>
            </div>
          </CardHeader>

          <form
            onSubmit={passwordForm.handleSubmit(onChangePassword)}
            noValidate
            className="space-y-4"
          >
            <Input
              label="Current Password"
              type={showPasswords ? 'text' : 'password'}
              requiredMark
              leftIcon={<KeyRound className="h-4 w-4" />}
              error={passwordForm.formState.errors.currentPassword?.message}
              rightElement={
                <button
                  type="button"
                  onClick={() => setShowPasswords((prev) => !prev)}
                  aria-label={showPasswords ? 'Hide passwords' : 'Show passwords'}
                  className="text-[#64748B] hover:text-[#172B4D] cursor-pointer"
                >
                  {showPasswords ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              }
              {...passwordForm.register('currentPassword')}
            />

            <Input
              label="New Password"
              type={showPasswords ? 'text' : 'password'}
              requiredMark
              error={passwordForm.formState.errors.newPassword?.message}
              {...passwordForm.register('newPassword')}
            />

            <Input
              label="Confirm New Password"
              type={showPasswords ? 'text' : 'password'}
              requiredMark
              error={passwordForm.formState.errors.confirmPassword?.message}
              {...passwordForm.register('confirmPassword')}
            />

            <Button type="submit" variant="secondary" className="w-full">
              Update Password
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
};
