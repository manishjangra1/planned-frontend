'use client';

import { useRouter } from 'next/navigation';
import Image from 'next/image';
import React, { useState } from 'react';
import { z } from 'zod';
import Button from '@/app/components/ui/Button';
import InputWithLabel from '@/app/components/ui/InputWithLabel';
import { toast } from 'sonner';
import appServiceInstance from '@/app/services/AppServices';
import Footer from "@/app/components/frontend/common-components/FooterEnhanced";
import Nav from "@/app/components/frontend/common-components/headerEnhanced";


// Constants
const API_ERROR_RESPONSE_MSG = 'Something went wrong. Please try again.';
const RESET_PASSWORD_OTP_SENT_MSG = 'Password reset email sent successfully.';

// Validation schema
const emailSchema = z.object({
    email: z.string().email('Please enter a valid email address'),
});

// type EmailData = z.infer<typeof emailSchema>;

const ForgotPasswordPage = () => {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({
        email: '',
        api: '',
    });

    const handleBlur = () => {
        const result = emailSchema.safeParse({ email });
        if (!result.success) {
            const emailError = result.error.errors.find((err) => err.path[0] === 'email');
            setErrors((prev) => ({
                ...prev,
                email: emailError ? emailError.message : '',
            }));
        } else {
            setErrors((prev) => ({ ...prev, email: '' }));
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newEmail = e.target.value;
        setEmail(newEmail);

        const result = emailSchema.safeParse({ email: newEmail });
        if (!result.success) {
            const emailError = result.error.errors.find((err) => err.path[0] === 'email');
            setErrors((prev) => ({
                ...prev,
                email: emailError ? emailError.message : '',
            }));
        } else {
            setErrors((prev) => ({ ...prev, email: '' }));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrors({ email: '', api: '' });


        const result = emailSchema.safeParse({ email });
        if (!result.success) {
            const emailError = result.error.errors.find((err) => err.path[0] === 'email');
            setErrors({ email: emailError ? emailError.message : '', api: '' });
            return;
        }

        try {
            setLoading(true);
            const response = await appServiceInstance.ForgotPassword({ email });

            if (response?.status === 200) {
                toast.success(RESET_PASSWORD_OTP_SENT_MSG);
                localStorage.setItem("reset-email", email);
                router.push('/forgot-password/sent-mail');
            } else {
                setErrors({ email: '', api: response.data?.message || API_ERROR_RESPONSE_MSG });
            }
        } catch (error: any) {
            const errorMsg =
                error?.data?.message ||
                error?.data?.errors?.[0]?.email ||
                API_ERROR_RESPONSE_MSG;

            setErrors({ email: '', api: errorMsg });
            toast.error(errorMsg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full flex flex-col min-h-screen">
            {/* <Header login={false} /> */}
            <Nav className="bg-[#4255860D]" menuColorClass="!text-[#0F1419]" />
            <div className="md:h-[190px] h-[130px]" />
            <section className="w-full mb-12 flex-col md:min-h-[calc(100vh-450px)] flex items-center justify-center flex-1">
                <div className="container-fluid w-full">
                    <div className="row login-container w-full">
                        <div className="max-w-[90%] flex w-full mx-auto flex-col justify-center">
                            <div className="login-form recover mx-auto my-0 w-full md:max-w-[558px] rounded-[10px] bg-white px-4 py-8 md:px-[58px] md:py-[73px]" style={{ boxShadow: 'rgba(17, 12, 46, 0.15) 0px 48px 100px 0px' }}>
                                <div className="flex flex-col items-center justify-center text-center">
                                    <Image
                                        alt="Logo"
                                        className="logo mb-3"
                                        src="/img/logo1.png"
                                        width={150}
                                        height={80}
                                    />
                                    <h1 className="mb-[10px] text-lg md:mb-[18px] font-bold md:text-[22px] font-conthrax lg:text-[25px]">
                                        Recover Your Account
                                    </h1>
                                </div>

                                <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                                    <div>
                                        <InputWithLabel
                                            type="email"
                                            placeholder="example@gmail.com"
                                            id="email"
                                            name="email"
                                            label="Email Address"
                                            className="!bg-[#e8f0fe]"
                                            value={email}
                                            onChange={handleChange}
                                            onBlur={handleBlur}
                                            error={errors.email}
                                        />
                                        <div className="min-h-[20px]">
                                            {errors.api && (
                                                <div className="p-1 text-red-500">{errors.api}</div>
                                            )}
                                        </div>
                                    </div>

                                    <Button type="submit" className='!bg-gradient-to-r !from-[#425586] !to-[#425586] !rounded-[30px] !border-[#425586]' disabled={loading}>
                                        {loading ? 'Sending...' : 'Send Reset Password Link'}
                                    </Button>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
            <div className="w-full">
                <Footer />
            </div>
        </div>
    );
};

export default ForgotPasswordPage;
