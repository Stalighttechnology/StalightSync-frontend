"use client";

import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CreateNewUser } from '@/lib/users';
import { API } from '@/lib/api';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';

interface FormItem {
    name: string;
    type: string;
    placeHolder: string;
}

interface AuthFormProps {
    type: 'LOGIN' | 'SIGNUP';
    formItems: FormItem[];
}

export type FormState = {
    success: boolean;
    errors?: Record<string, string>;
    redirectUrl?: string;
};

const AuthForm = (props: AuthFormProps) => {
    const navigate = useNavigate();
    const [state, setState] = useState<FormState>({ success: false, errors: {} });
    const [pending, setPending] = useState(false);
    const [formValues, setFormValues] = useState<Record<string, string>>({});

    useEffect(() => {
        if (state.success && state.redirectUrl && props.type === 'LOGIN') {
            const timer = setTimeout(() => {
                navigate(state.redirectUrl!);
            }, 1000);
            return () => clearTimeout(timer);
        }
    }, [state.success, state.redirectUrl, navigate, props.type]);

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = event.target;
        setFormValues((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setPending(true);
        setState({ success: false, errors: {} });

        try {
            if (props.type === 'LOGIN') {
                const response = await API.post('/auth/login/', {
                        email: formValues.email || '',
                        password: formValues.password || '',
                });
                const data = response.data;
                localStorage.setItem('token', data.access);
                localStorage.setItem('role', data.user.role);
                localStorage.setItem('user_id', String(data.user.id ?? ''));
                localStorage.setItem('access_token', data.access);
                localStorage.setItem('refresh_token', data.refresh);
                localStorage.setItem('user_data', JSON.stringify(data.user));

                const userRole = data.user.role;
                const redirectUrl =
                    userRole === 'admin'
                        ? '/admin/dashboard'
                        : userRole === 'batch_admin'
                            ? '/batch-admin/dashboard'
                            : '/dashboard';

                setState({ success: true, errors: {}, redirectUrl });
                return;
            }

            if ((formValues.password || '') !== (formValues.confirmpassword || '')) {
                setState({
                    success: false,
                    errors: {
                        confirmpassword: 'Passwords do not match',
                    },
                });
                return;
            }

            await CreateNewUser({
                fullname: formValues.fullname || '',
                email: formValues.email || '',
                password: formValues.password || '',
            });

            setState({ success: true, errors: {} });
        } catch (error: any) {
            setState({
                success: false,
                errors: {
                    general: error?.response?.data?.error || error?.message || 'Unable to reach backend. Check that Django is running on localhost:8000.',
                },
            });
        } finally {
            setPending(false);
        }
    };

    return (
        <div className='flex gap-3 flex-col'>
            <form onSubmit={handleSubmit} className='flex flex-col gap-3'>
                {props.formItems.map((item, index) => {
                    const fieldName = item.name.replaceAll(' ', '').toLowerCase();
                    return (
                        <section key={index} className='flex flex-col gap-1'>
                            <Label className='text-sm md:text-[16px]' htmlFor={fieldName}>
                                {item.name}
                            </Label>
                            <Input
                                type={item.type}
                                name={fieldName}
                                id={fieldName}
                                placeholder={item.placeHolder}
                                required
                                value={formValues[fieldName] || ''}
                                onChange={handleChange}
                                className="rounded-tl-2xl border-2 focus:outline-none focus:ring-0 py-5"
                            />
                            {state.errors && state.errors[fieldName] && (
                                <p className="text-sm text-red-600">{state.errors[fieldName]}</p>
                            )}
                        </section>
                    );
                })}
                {state.errors?.general && (
                    <span className=" text-center text-sm text-red-600">{state.errors.general}</span>
                )}
                {props.type === 'SIGNUP' && state.success && (
                    <p className='text-center opacity-80'>
                        Account Successfully Created, please
                        <Link to="/login" className="flex-1 text-center">
                            <span className='font-bold opacity-100 '> login</span>
                        </Link>
                    </p>
                )}
                {props.type === 'LOGIN' && state.success && (
                    <p className='text-center text-green-600'>Login successful! Redirecting...</p>
                )}
                <button
                    type='submit'
                    className='bg-black text-gray py-2.5 text-md font-semibold rounded-4xl cursor-pointer hover:bg-blue-200 hover:text-dark transition ease-in-out duration-500'>
                    {props.type === 'LOGIN'
                        ? pending ? 'Signing in...' : 'Sign in'
                        : pending ? 'Signing up...' : 'Sign up'}
                </button>
            </form>

            {props.type === 'LOGIN' && (
                <p className='text-center opacity-80'>
                    Don&apos;t have account?
                    <Link to="/signup" className="flex-1 text-center">
                        <span className='font-semibold opacity-100'> Sign up</span>
                    </Link>
                </p>
            )}
        </div>
    );
};

export default AuthForm;

