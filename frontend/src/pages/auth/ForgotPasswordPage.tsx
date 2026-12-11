import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowRight, CheckCircle2, Mail } from 'lucide-react';
import { toast } from 'sonner';
import { AuthLayout } from '@/layouts/AuthLayout';
import { Button, Input } from '@/components/ui';

const forgotPasswordSchema = z.object({
  email: z
    .string()
    .min(1, 'Work email is required.')
    .email('Please enter a valid email address.'),
});

type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;

export const ForgotPasswordPage: React.FC = () => {
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = async (values: ForgotPasswordValues) => {
    await new Promise((resolve) => setTimeout(resolve, 400));
    setSubmittedEmail(values.email);
    toast.success('Password reset link sent');
  };

  return (
    <AuthLayout
      title="Forgot your password?"
      subtitle="Enter your work email and we'll send instructions to reset your password."
    >
      {submittedEmail ? (
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-xl border border-[#16A36A]/25 bg-[#ECFDF5] p-4">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#16A36A]" />
            <div className="text-[13.5px] text-[#172B4D]">
              <p className="font-semibold">Reset link sent successfully</p>
              <p className="mt-1 text-[#64748B]">
                If an account exists for{' '}
                <span className="font-medium text-[#172B4D]">{submittedEmail}</span>,
                you will receive a reset link shortly.
              </p>
            </div>
          </div>

          <Link to="/reset-password?token=demo-reset-token" className="block">
            <Button
              size="lg"
              className="w-full"
              rightIcon={<ArrowRight className="h-4 w-4" />}
            >
              Continue to Reset Password
            </Button>
          </Link>

          <Link to="/login" className="block">
            <Button variant="outline" size="lg" className="w-full">
              Back to Sign In
            </Button>
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <Input
            label="Work Email"
            type="email"
            requiredMark
            placeholder="alex.nguyen@techviet.vn"
            leftIcon={<Mail className="h-4 w-4" />}
            error={errors.email?.message}
            {...register('email')}
          />

          <Button
            type="submit"
            size="lg"
            loading={isSubmitting}
            className="w-full"
          >
            {isSubmitting ? 'Sending Reset Link...' : 'Send Reset Link'}
          </Button>

          <p className="pt-2 text-center text-[13px] text-[#64748B]">
            Remembered your password?{' '}
            <Link to="/login" className="font-semibold text-[#2563EB] hover:underline">
              Sign In
            </Link>
          </p>
        </form>
      )}
    </AuthLayout>
  );
};
