import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ requiredRole }) => {
    const { user, loading } = useAuth();
    const location = useLocation();

    // Still checking localStorage — render nothing to avoid flash
    if (loading) {
        return (
            <div className='min-h-screen flex items-center justify-center bg-gray-50'>
                <div className='flex flex-col items-center gap-3'>
                    <div className='w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin' />
                    <p className='text-sm text-gray-500'>Loading...</p>
                </div>
            </div>
        );
    }

    // Not logged in — send to login, remember where they came from
    if (!user) {
        return <Navigate to='/login' state={{ from: location }} replace />;
    }

    // Logged in but wrong role (e.g. jobseeker trying to access employer route)
    if (requiredRole && user.role !== requiredRole) {
        const fallback = user.role === 'employer' ? '/employer-dashboard' : '/find-jobs';
        return <Navigate to={fallback} replace />;
    }

    return <Outlet />;
};

export default ProtectedRoute;