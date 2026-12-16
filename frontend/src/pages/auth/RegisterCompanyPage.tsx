import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Building2,
  Eye,
  EyeOff,
  FileBadge2,
  Lock,
  Mail,
  MapPin,
  Phone,
  User,
} from 'lucide-react';
import { toast } from 'sonner';
import { AuthLayout } from '@/layouts/AuthLayout';
import { Button, Input } from '@/components/ui';
import { useApp } from '@/contexts/AppContext';

const registerCompanySchema = z
  .object({
    companyName: z
      .string()
      .min(2, 'Company name must be at least 2 characters.'),
    companyEmail: z
      .string()
      .min(1, 'Company email is required.')
      .email('Please enter a valid company email.'),
    companyPhone: z
      .string()
      .min(8, 'Please enter a valid company phone number.'),
    address: z.string().min(4, 'Company address is required.'),
    taxCode: z.string().optional(),
    fullName: z.string().min(2, 'Administrator full name is required.'),
    workEmail: z
      .string()
      .min(1, 'Work email is required.')
      .email('Please enter a valid work email.'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters.'),
    confirmPassword: z
      .string()
      .min(1, 'Please confirm your password.'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

type RegisterCompanyValues = z.infer<typeof registerCompanySchema>;

export const RegisterCompanyPage: React.FC = () => {
  const navigate = useNavigate();
  const { registerCompanyTenant } = useApp();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterCompanyValues>({
    resolver: zodResolver(registerCompanySchema),
    defaultValues: {
      companyName: '',
      companyEmail: '',
      companyPhone: '',
      address: '',
      taxCode: '',
      fullName: '',
      workEmail: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (values: RegisterCompanyValues) => {
    try {
      await registerCompanyTenant({
        companyName: values.companyName,
        companyEmail: values.companyEmail,
        companyPhone: values.companyPhone,
        address: values.address,
        taxCode: values.taxCode,
        fullName: values.fullName,
        workEmail: values.workEmail,
        password: values.password,
      });
      toast.success(`Company "${values.companyName}" registered! Welcome, Admin.`);
      navigate('/dashboard');
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? 'Registration failed. Please check your details and try again.';
      toast.error(message);
    }
  };

  return (
    <AuthLayout
      title="Register your company"
      subtitle="Create your isolated company tenant and first Company Admin account."
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        {/* Company Information */}
        <div className="space-y-3.5">
          <p className="text-[12px] font-semibold uppercase tracking-wider text-[#2563EB]">
            Company Information
          </p>

          <Input
            label="Company Name"
            requiredMark
            placeholder="TechViet Solutions JSC"
            leftIcon={<Building2 className="h-4 w-4" />}
            error={errors.companyName?.message}
            {...register('companyName')}
          />

          <div className="grid gap-3.5 sm:grid-cols-2">
            <Input
              label="Company Email"
              type="email"
              requiredMark
              placeholder="finance@techviet.vn"
              leftIcon={<Mail className="h-4 w-4" />}
              error={errors.companyEmail?.message}
              {...register('companyEmail')}
            />
            <Input
              label="Company Phone"
              type="tel"
              requiredMark
              placeholder="+84 28 3822 1234"
              leftIcon={<Phone className="h-4 w-4" />}
              error={errors.companyPhone?.message}
              {...register('companyPhone')}
            />
          </div>

          <Input
            label="Address"
            requiredMark
            placeholder="District 1, Ho Chi Minh City"
            leftIcon={<MapPin className="h-4 w-4" />}
            error={errors.address?.message}
            {...register('address')}
          />

          <Input
            label="Tax Code (Optional)"
            placeholder="0312345678"
            leftIcon={<FileBadge2 className="h-4 w-4" />}
            error={errors.taxCode?.message}
            {...register('taxCode')}
          />
        </div>

        <div className="border-t border-[#E2E8F0] pt-4 space-y-3.5">
          <p className="text-[12px] font-semibold uppercase tracking-wider text-[#2563EB]">
            Administrator Information
          </p>

          <div className="grid gap-3.5 sm:grid-cols-2">
            <Input
              label="Full Name"
              requiredMark
              placeholder="Hoang Pham"
              leftIcon={<User className="h-4 w-4" />}
              error={errors.fullName?.message}
              {...register('fullName')}
            />
            <Input
              label="Work Email"
              type="email"
              requiredMark
              placeholder="hoang.pham@techviet.vn"
              leftIcon={<Mail className="h-4 w-4" />}
              error={errors.workEmail?.message}
              {...register('workEmail')}
            />
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2">
            <Input
              label="Password"
              type={showPassword ? 'text' : 'password'}
              requiredMark
              placeholder="Min. 8 characters"
              leftIcon={<Lock className="h-4 w-4" />}
              error={errors.password?.message}
              rightElement={
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="text-[#64748B] hover:text-[#172B4D] cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              }
              {...register('password')}
            />

            <Input
              label="Confirm Password"
              type={showPassword ? 'text' : 'password'}
              requiredMark
              placeholder="Re-enter password"
              leftIcon={<Lock className="h-4 w-4" />}
              error={errors.confirmPassword?.message}
              {...register('confirmPassword')}
            />
          </div>
        </div>

        <Button
          type="submit"
          size="lg"
          loading={isSubmitting}
          className="w-full"
        >
          {isSubmitting ? 'Creating Company Account...' : 'Create Company Account'}
        </Button>

        <p className="text-center text-[13px] text-[#64748B]">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[#2563EB] hover:underline">
            Sign In
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
};
