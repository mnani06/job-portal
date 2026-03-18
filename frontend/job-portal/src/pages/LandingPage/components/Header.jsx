import React from 'react';
import { motion } from 'framer-motion';
import { Briefcase } from 'lucide-react';
import { useNavigate } from 'react-router-dom';


const Header = () => {
    const isAuthenticated = true;
    const user = { fullName: "John Doe", role: "employer" };
    const navigate = useNavigate();

  return <motion.header
    initial={{ opacity: 0, y: -20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.6 }}
    className="fixed top-0 left-0 right-0 bg-white/95 backdrop-blur-sm border-b border-gray-200 z-50">
    <div className='container mx-auto px-4'>
    <div className='flex items-center justify-between h-16'>
        {/*logo*/}
        <div className='flex items-center space-x-3' onClick={() => navigate("/")}>
            <div className='w-8 h-8 bg-linear-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center'>
                <Briefcase className='w-5 h-5 text-white'/>
            </div>
            <span className='font-bold text-xl text-gray-900'>Sampath Consultancy</span>
        </div>

            {/* Navigation Links - Hidden on mobile */}
            <nav className='hidden md:flex items-center space-x-8'>
                <a onClick={() => navigate("/find-jobs")}
                    className='text-gray-600 hover:text-gray-900 transition-colors font-medium'>Find Jobs</a>
                <a 
                onClick={() => 
                    navigate( isAuthenticated && user?.role === "employer" ? "/employer-dashboard" : "/login" )}
                className='text-gray-600 hover:text-gray-900 transition-colors font-medium'>For Employers
                </a>
            </nav>

            {/*Auth Buttons*/}
            <div className='flex items-center space-x-3'>
                {isAuthenticated ? (
                    <div className='flex items-center space-x-3'>
                        <span className='text-gray-700'>Welcome, {user?.fullName}</span>
                        <a href={
                            user?.role === "employer" ? "/employer-dashboard" : "/find-jobs"
                        }
                        className='bg-linear-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 transition-all duration-300 shadow-sm hover:shadow-md font-medium py-2 px-6 rounded-lg'>Dashboard</a>
                    </div>
                ) : (
                    <>
                    <a href="/login" className='text-gray-600 hover:text-gray-900 transition-colors font-medium px-4 py-2 rounded-lg hover:bg-gray-50'>Login</a>
                    <a href="/signup" className='text-gray-600 hover:text-gray-900 transition-colors font-medium px-4 py-2 rounded-lg hover:bg-gray-50'>Sign Up</a>
                    </>
                )}
            </div>
        </div>
    </div>
  </motion.header>;
   
};

export default Header
