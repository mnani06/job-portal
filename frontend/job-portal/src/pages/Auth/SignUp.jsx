import React from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Lock, Eye, EyeOff, Upload, UserCheck, Building2, CheckCircle, AlertCircle, Loader } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { validateEmail, validatePassword, validateAvatar } from '../../utils/helper';
import { useAuth } from '../../context/AuthContext';

const SignUp = () => {
    const navigate = useNavigate();
    const { register } = useAuth();

    const [formData, setFormData] = React.useState({
        fullName: '',
        email: '',
        password: '',
        role: '',
        avatar: null,
        companyName: '',
        companyDescription: '',
    });

    const [formState, setFormState] = React.useState({
        loading: false,
        error: {},
        avatarPreview: null,
        showPassword: false,
        success: false,
    });

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (formState.error[name]) {
            setFormState(prev => ({ ...prev, error: { ...prev.error, [name]: '' } }));
        }
    };

    const handleRoleChange = (role) => {
        setFormData(prev => ({ ...prev, role }));
        if (formState.error.role) {
            setFormState(prev => ({ ...prev, error: { ...prev.error, role: '' } }));
        }
    };

    const handleAvatarChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const error = validateAvatar(file);
            if (error) {
                setFormState(prev => ({ ...prev, error: { ...prev.error, avatar: error } }));
                return;
            }
            setFormData(prev => ({ ...prev, avatar: file }));
            const reader = new FileReader();
            reader.onload = (e) => {
                setFormState(prev => ({ ...prev, avatarPreview: e.target.result, error: { ...prev.error, avatar: '' } }));
            };
            reader.readAsDataURL(file);
        }
    };

    const validateForm = () => {
        const error = {
            fullName: !formData.fullName.trim() ? 'Full name is required' : '',
            email: validateEmail(formData.email),
            password: validatePassword(formData.password),
            role: !formData.role ? 'Please select a role' : '',
        };

        if (formData.role === 'employer' && !formData.companyName.trim()) {
            error.companyName = 'Company name is required';
        }

        Object.keys(error).forEach(key => { if (!error[key]) delete error[key]; });
        setFormState(prev => ({ ...prev, error }));
        return Object.keys(error).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateForm()) return;

        setFormState(prev => ({ ...prev, loading: true, error: {} }));

        try {
            // Build FormData for multipart (avatar file upload)
            const data = new FormData();
            data.append('name', formData.fullName.trim());
            data.append('email', formData.email);
            data.append('password', formData.password);
            data.append('role', formData.role);
            if (formData.avatar) data.append('avatar', formData.avatar);
            if (formData.role === 'employer') {
                data.append('companyName', formData.companyName.trim());
                data.append('companyDescription', formData.companyDescription.trim());
            }

            const user = await register(data);
            setFormState(prev => ({ ...prev, loading: false, success: true }));

            setTimeout(() => {
                navigate(user.role === 'employer' ? '/employer-dashboard' : '/find-jobs', { replace: true });
            }, 1500);
        } catch (error) {
            setFormState(prev => ({
                ...prev,
                loading: false,
                error: { submit: error.response?.data?.message || 'Registration failed. Please try again.' },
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
                    <CheckCircle className='w-16 h-16 text-green-500 mb-4' />
                    <h2 className='text-2xl font-bold text-gray-900 mb-2'>Account Created!</h2>
                    <div className='animate-spin w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full mx-auto' />
                    <p className='text-sm text-gray-600 mt-2'>Redirecting to your dashboard...</p>
                </motion.div>
            </div>
        );
    }

    return (
        <div className='min-h-screen flex items-center justify-center bg-gray-50 px-4 py-10'>
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className='bg-white p-8 rounded-xl shadow-lg max-w-md w-full'
            >
                <div className='text-center mb-8'>
                    <h2 className='text-2xl font-bold text-gray-900 mb-2'>Create Account</h2>
                    <p className='text-gray-600'>Join Sampath Consultancy today</p>
                </div>

                <form onSubmit={handleSubmit} className='space-y-5'>
                    {/* Full Name */}
                    <div>
                        <label className='block text-sm font-medium text-gray-700 mb-2'>Full Name *</label>
                        <div className='relative'>
                            <User className='absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5' />
                            <input
                                type='text'
                                name='fullName'
                                value={formData.fullName}
                                onChange={handleInputChange}
                                placeholder='Enter your full name'
                                className={`w-full pl-10 pr-4 py-3 rounded-lg border ${formState.error.fullName ? 'border-red-500' : 'border-gray-300'} focus:border-transparent focus:ring-2 focus:ring-blue-500 transition-colors`}
                            />
                        </div>
                        {formState.error.fullName && (
                            <p className='text-red-500 text-sm mt-1 flex items-center'>
                                <AlertCircle className='w-4 h-4 mr-1' /> {formState.error.fullName}
                            </p>
                        )}
                    </div>

                    {/* Email */}
                    <div>
                        <label className='block text-sm font-medium text-gray-700 mb-2'>Email *</label>
                        <div className='relative'>
                            <Mail className='absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5' />
                            <input
                                type='email'
                                name='email'
                                value={formData.email}
                                onChange={handleInputChange}
                                placeholder='Enter your email address'
                                className={`w-full pl-10 pr-4 py-3 rounded-lg border ${formState.error.email ? 'border-red-500' : 'border-gray-300'} focus:border-transparent focus:ring-2 focus:ring-blue-500 transition-colors`}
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
                        <label className='block text-sm font-medium text-gray-700 mb-2'>Password *</label>
                        <div className='relative'>
                            <Lock className='absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5' />
                            <input
                                type={formState.showPassword ? 'text' : 'password'}
                                name='password'
                                value={formData.password}
                                onChange={handleInputChange}
                                placeholder='Enter your password'
                                className={`w-full pl-10 pr-12 py-3 rounded-lg border ${formState.error.password ? 'border-red-500' : 'border-gray-300'} focus:border-transparent focus:ring-2 focus:ring-blue-500 transition-colors`}
                            />
                            <button
                                type='button'
                                onClick={() => setFormState(prev => ({ ...prev, showPassword: !prev.showPassword }))}
                                className='absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600'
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

                    {/* Avatar Upload */}
                    <div>
                        <label className='block text-sm font-medium text-gray-700 mb-2'>Profile Picture (Optional)</label>
                        <div className='flex items-center space-x-4'>
                            <div className='w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden shrink-0'>
                                {formState.avatarPreview ? (
                                    <img src={formState.avatarPreview} alt='Preview' className='w-full h-full object-cover' />
                                ) : (
                                    <User className='w-8 h-8 text-gray-400' />
                                )}
                            </div>
                            <div className='flex-1'>
                                <input type='file' id='avatar' accept='.jpg,.jpeg,.png' onChange={handleAvatarChange} className='hidden' />
                                <label htmlFor='avatar' className='cursor-pointer bg-gray-50 border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-100 transition-colors flex items-center space-x-2'>
                                    <Upload className='w-4 h-4' />
                                    <span>Upload Photo</span>
                                </label>
                                <p className='text-xs text-gray-500 mt-1'>JPG, PNG (max 2MB)</p>
                            </div>
                        </div>
                        {formState.error.avatar && (
                            <p className='text-red-500 text-sm mt-1 flex items-center'>
                                <AlertCircle className='w-4 h-4 mr-1' /> {formState.error.avatar}
                            </p>
                        )}
                    </div>

                    {/* Role Selection */}
                    <div>
                        <label className='block text-sm font-medium text-gray-700 mb-2'>I am a *</label>
                        <div className='grid grid-cols-2 gap-4'>
                            <button type='button' onClick={() => handleRoleChange('jobseeker')}
                                className={`p-4 rounded-lg border-2 transition-all ${formData.role === 'jobseeker' ? 'border-blue-600 bg-blue-50' : 'border-gray-100 hover:border-gray-200'}`}>
                                <UserCheck className='w-8 h-8 mx-auto mb-2' />
                                <div className='font-medium'>Job Seeker</div>
                                <div className='text-xs text-gray-500'>Looking for opportunities</div>
                            </button>
                            <button type='button' onClick={() => handleRoleChange('employer')}
                                className={`p-4 rounded-lg border-2 transition-all ${formData.role === 'employer' ? 'border-purple-600 bg-purple-50' : 'border-gray-100 hover:border-gray-200'}`}>
                                <Building2 className='w-8 h-8 mx-auto mb-2' />
                                <div className='font-medium'>Employer</div>
                                <div className='text-xs text-gray-500'>Looking to hire talent</div>
                            </button>
                        </div>
                        {formState.error.role && (
                            <p className='text-red-500 text-sm mt-2 flex items-center'>
                                <AlertCircle className='w-4 h-4 mr-1' /> {formState.error.role}
                            </p>
                        )}
                    </div>

                    {/* Employer extra fields */}
                    {formData.role === 'employer' && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className='space-y-4'
                        >
                            <div>
                                <label className='block text-sm font-medium text-gray-700 mb-2'>Company Name *</label>
                                <input
                                    type='text'
                                    name='companyName'
                                    value={formData.companyName}
                                    onChange={handleInputChange}
                                    placeholder='Enter your company name'
                                    className={`w-full px-4 py-3 rounded-lg border ${formState.error.companyName ? 'border-red-500' : 'border-gray-300'} focus:border-transparent focus:ring-2 focus:ring-purple-500 transition-colors`}
                                />
                                {formState.error.companyName && (
                                    <p className='text-red-500 text-sm mt-1 flex items-center'>
                                        <AlertCircle className='w-4 h-4 mr-1' /> {formState.error.companyName}
                                    </p>
                                )}
                            </div>
                            <div>
                                <label className='block text-sm font-medium text-gray-700 mb-2'>Company Description (Optional)</label>
                                <textarea
                                    name='companyDescription'
                                    value={formData.companyDescription}
                                    onChange={handleInputChange}
                                    placeholder='Tell candidates about your company...'
                                    rows={3}
                                    className='w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-transparent focus:ring-2 focus:ring-purple-500 transition-colors resize-none'
                                />
                            </div>
                        </motion.div>
                    )}

                    {/* Submit error */}
                    {formState.error.submit && (
                        <div className='bg-red-50 border border-red-200 rounded-lg p-3'>
                            <p className='text-red-700 text-sm flex items-center'>
                                <AlertCircle className='w-4 h-4 mr-1' /> {formState.error.submit}
                            </p>
                        </div>
                    )}

                    {/* Submit button */}
                    <button
                        type='submit'
                        disabled={formState.loading}
                        className='w-full bg-linear-to-r from-blue-600 to-purple-600 text-white py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2'
                    >
                        {formState.loading ? (
                            <><Loader className='w-5 h-5 animate-spin' /><span>Creating Account...</span></>
                        ) : (
                            <span>Create Account</span>
                        )}
                    </button>

                    <div className='text-center'>
                        <p className='text-gray-600'>
                            Already have an account?{' '}
                            <a href='/login' className='text-blue-600 hover:text-blue-700 font-medium'>Login here</a>
                        </p>
                    </div>
                </form>
            </motion.div>
        </div>
    );
};

export default SignUp;