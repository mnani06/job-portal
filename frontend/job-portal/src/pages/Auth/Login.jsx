import React from 'react';
import { motion } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff, Loader, AlertCircle, CheckCircle } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { validateEmail } from '../../utils/helper';
import { useAuth } from '../../context/AuthContext';

const Login = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { login } = useAuth();

    // Redirect to where they came from, or role-based dashboard
    const from = location.state?.from?.pathname || null;

    const [formData, setFormData] = React.useState({
        email: '',
        password: '',
    });

    const [formState, setFormState] = React.useState({
        loading: false,
        error: {},
        success: false,
        showPassword: false,
    });

    const validatePassword = (password) => {
        if (!password) return 'Password is required.';
        return '';
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (formState.error[name]) {
            setFormState(prev => ({ ...prev, error: { ...prev.error, [name]: '' } }));
        }
    };

    const validateForm = () => {
        const error = {
            email: validateEmail(formData.email),
            password: validatePassword(formData.password),
        };
        Object.keys(error).forEach(key => { if (!error[key]) delete error[key]; });
        setFormState(prev => ({ ...prev, error }));
        return Object.keys(error).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateForm()) return;

        setFormState(prev => ({ ...prev, loading: true, error: {} }));

        try {
            const user = await login(formData.email, formData.password);
            setFormState(prev => ({ ...prev, loading: false, success: true }));

            // Short delay so success screen is visible, then redirect
            setTimeout(() => {
                if (from) {
                    navigate(from, { replace: true });
                } else {
                    navigate(user.role === 'employer' ? '/employer-dashboard' : '/find-jobs', { replace: true });
                }
            }, 1200);
        } catch (error) {
            setFormState(prev => ({
                ...prev,
                loading: false,
                error: { submit: error.response?.data?.message || 'Login failed. Please try again.' },
            }));
        }
    };

    if (formState.success) {
        return (
            <div className='min-h-screen flex items-center justify-center bg-gray-50 px-4'>
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className='bg-white p-8 rounded-xl shadow-lg max-w-md w-full flex flex-col items-center text-center'
                >
                    <CheckCircle className='w-16 h-16 text-green-500 mx-auto mb-4' />
                    <h2 className='text-2xl font-bold text-gray-900 mb-2'>Login Successful</h2>
                    <div className='animate-spin w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full mx-auto' />
                    <p className='text-sm text-gray-600 mt-2'>Redirecting to dashboard...</p>
                </motion.div>
            </div>
        );
    }

    return (
        <div className='min-h-screen flex items-center justify-center bg-gray-50 px-4'>
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className='bg-white p-8 rounded-xl shadow-lg max-w-md w-full'
            >
                <div className='text-center mb-8'>
                    <h2 className='text-2xl font-bold text-gray-900 mb-2'>Welcome Back</h2>
                    <p className='text-gray-600'>Please login to your account</p>
                </div>

                <form onSubmit={handleSubmit} className='space-y-6'>
                    {/* Email */}
                    <div>
                        <label className='block text-sm font-medium text-gray-700 mb-2'>Email</label>
                        <div className='relative'>
                            <Mail className='absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5' />
                            <input
                                type='email'
                                name='email'
                                placeholder='Enter your email'
                                value={formData.email}
                                onChange={handleInputChange}
                                className={`w-full pl-10 py-3 rounded-lg border ${formState.error.email ? 'border-red-500' : 'border-gray-300'} focus:border-transparent focus:ring-2 focus:ring-blue-500 transition-colors`}
                            />
                        </div>
                        {formState.error.email && (
                            <p className='text-red-500 text-sm mt-1 flex items-center'>
                                <AlertCircle className='w-4 h-4 mr-1' /> {formState.error.email}
                            </p>
                        )}
                    </div>

                    {/* Password */}
                    <div>
                        <label className='block text-sm font-medium text-gray-700 mb-2'>Password</label>
                        <div className='relative'>
                            <Lock className='absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5' />
                            <input
                                type={formState.showPassword ? 'text' : 'password'}
                                name='password'
                                placeholder='Enter your password'
                                value={formData.password}
                                onChange={handleInputChange}
                                className={`w-full pl-10 pr-12 py-3 rounded-lg border ${formState.error.password ? 'border-red-500' : 'border-gray-300'} focus:border-transparent focus:ring-2 focus:ring-blue-500 transition-colors`}
                            />
                            <button
                                type='button'
                                onClick={() => setFormState(prev => ({ ...prev, showPassword: !prev.showPassword }))}
                                className='absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors'
                            >
                                {formState.showPassword ? <EyeOff className='w-5 h-5' /> : <Eye className='w-5 h-5' />}
                            </button>
                        </div>
                        {formState.error.password && (
                            <p className='text-red-500 text-sm mt-1 flex items-center'>
                                <AlertCircle className='w-4 h-4 mr-1' /> {formState.error.password}
                            </p>
                        )}
                    </div>

                    {/* Submit error */}
                    {formState.error.submit && (
                        <div className='bg-red-50 border border-red-200 p-3 rounded-lg'>
                            <p className='text-red-700 text-sm flex items-center'>
                                <AlertCircle className='w-4 h-4 mr-2' /> {formState.error.submit}
                            </p>
                        </div>
                    )}

                    {/* Submit button */}
                    <button
                        type='submit'
                        disabled={formState.loading}
                        className='w-full bg-linear-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 transition-all duration-300 shadow-lg hover:shadow-xl font-semibold py-3 px-6 rounded-lg flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed'
                    >
                        {formState.loading ? (
                            <><Loader className='w-5 h-5 animate-spin' /><span>Logging in...</span></>
                        ) : (
                            <span>Login</span>
                        )}
                    </button>

                    <div className='text-center'>
                        <p className='text-gray-600'>
                            Don't have an account?{' '}
                            <a href='/signup' className='text-blue-600 hover:text-blue-800 font-medium'>
                                Register here
                            </a>
                        </p>
                    </div>
                </form>
            </motion.div>
        </div>
    );
};

export default Login;