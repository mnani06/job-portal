import React from 'react';
import { motion } from 'framer-motion';
import { Briefcase } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';

const Header = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <motion.header
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="fixed top-0 left-0 right-0 bg-white/95 backdrop-blur-sm border-b border-gray-200 z-50"
        >
            <div className='container mx-auto px-4'>
                <div className='flex items-center justify-between h-16'>
                    {/* Logo */}
                    <div className='flex items-center space-x-3 cursor-pointer' onClick={() => navigate('/')}>
                        <div className='w-8 h-8 bg-linear-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center'>
                            <Briefcase className='w-5 h-5 text-white' />
                        </div>
                        <span className='font-bold text-xl text-gray-900'>Sampath Consultancy</span>
                    </div>

                    {/* Nav links */}
                    <nav className='hidden md:flex items-center space-x-8'>
                        <button onClick={() => navigate('/find-jobs')}
                            className='text-gray-600 hover:text-gray-900 transition-colors font-medium'>
                            Find Jobs
                        </button>
                        <button onClick={() => navigate(user?.role === 'employer' ? '/employer-dashboard' : '/login')}
                            className='text-gray-600 hover:text-gray-900 transition-colors font-medium'>
                            For Employers
                        </button>
                    </nav>

                    {/* Auth buttons */}
                    <div className='flex items-center space-x-3'>
                        {user ? (
                            <div className='flex items-center space-x-3'>
                                {/* Avatar */}
                                <div className="w-8 h-8 rounded-full bg-linear-to-br from-blue-100 to-purple-100 flex items-center justify-center overflow-hidden cursor-pointer"
                                    onClick={() => navigate(user.role === 'employer' ? '/employer-dashboard' : '/profile')}>
                                    {user.avatar
                                        ? <img src={`http://localhost:5000${user.avatar}`} alt="avatar" className="w-full h-full object-cover" />
                                        : <span className="text-blue-700 font-bold text-xs">{user.name?.charAt(0)}</span>}
                                </div>
                                <span className='text-gray-700 text-sm hidden sm:block'>
                                    {user.name?.split(' ')[0]}
                                </span>
                                <button onClick={() => navigate(user.role === 'employer' ? '/employer-dashboard' : '/find-jobs')}
                                    className='bg-linear-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 transition-all duration-300 font-medium py-2 px-5 rounded-lg text-sm'>
                                    Dashboard
                                </button>
                                <button onClick={handleLogout}
                                    className='text-gray-500 hover:text-red-500 transition-colors text-sm font-medium'>
                                    Logout
                                </button>
                            </div>
                        ) : (
                            <>
                                <button onClick={() => navigate('/login')}
                                    className='text-gray-600 hover:text-gray-900 transition-colors font-medium px-4 py-2 rounded-lg hover:bg-gray-50'>
                                    Login
                                </button>
                                <button onClick={() => navigate('/signup')}
                                    className='bg-linear-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 transition-all font-medium py-2 px-5 rounded-lg text-sm'>
                                    Sign Up
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </motion.header>
    );
};

export default Header;