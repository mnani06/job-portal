import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Briefcase, Users, TrendingUp, Eye, Plus, ArrowRight,
    Clock, MapPin, Building2, Calendar, LogOut,
    Menu, X, ChevronRight,
} from 'lucide-react';
import { NAVIGATION_MENU } from '../../utils/data';

// ─── Mock data (swap with API calls once backend is ready) ────────────────────
const MOCK_STATS = [
    {
        label: 'Jobs Posted', value: '12', change: '+2 this month', positive: true,
        icon: Briefcase, bg: 'bg-blue-50', iconColor: 'text-blue-600',
    },
    {
        label: 'Active Listings', value: '8', change: '4 expiring soon', positive: null,
        icon: TrendingUp, bg: 'bg-purple-50', iconColor: 'text-purple-600',
    },
    {
        label: 'Total Applications', value: '134', change: '+18 this week', positive: true,
        icon: Users, bg: 'bg-emerald-50', iconColor: 'text-emerald-600',
    },
    {
        label: 'Profile Views', value: '2.4k', change: '+12% vs last month', positive: true,
        icon: Eye, bg: 'bg-orange-50', iconColor: 'text-orange-600',
    },
];

const MOCK_JOBS = [
    { id: 1, title: 'Senior Frontend Engineer', location: 'Bangalore, India', type: 'Full-time', applicants: 34, status: 'active', postedDate: '3 days ago' },
    { id: 2, title: 'Product Manager', location: 'Remote', type: 'Full-time', applicants: 52, status: 'active', postedDate: '1 week ago' },
    { id: 3, title: 'UI/UX Designer', location: 'Mumbai, India', type: 'Contract', applicants: 21, status: 'active', postedDate: '2 weeks ago' },
    { id: 4, title: 'DevOps Engineer', location: 'Hyderabad, India', type: 'Full-time', applicants: 9, status: 'closed', postedDate: '1 month ago' },
];

const MOCK_APPLICANTS = [
    { id: 1, name: 'Priya Sharma', role: 'Senior Frontend Engineer', appliedDate: '2 hours ago', status: 'new', avatar: 'PS', avatarColor: 'from-pink-400 to-rose-500' },
    { id: 2, name: 'Arjun Mehta', role: 'Product Manager', appliedDate: '5 hours ago', status: 'reviewed', avatar: 'AM', avatarColor: 'from-blue-400 to-indigo-500' },
    { id: 3, name: 'Sneha Patel', role: 'UI/UX Designer', appliedDate: '1 day ago', status: 'shortlisted', avatar: 'SP', avatarColor: 'from-emerald-400 to-teal-500' },
    { id: 4, name: 'Rohit Kumar', role: 'Senior Frontend Engineer', appliedDate: '1 day ago', status: 'rejected', avatar: 'RK', avatarColor: 'from-orange-400 to-amber-500' },
    { id: 5, name: 'Ananya Singh', role: 'Product Manager', appliedDate: '2 days ago', status: 'new', avatar: 'AS', avatarColor: 'from-purple-400 to-violet-500' },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
const STATUS_CONFIG = {
    active:      { label: 'Active',      classes: 'bg-emerald-100 text-emerald-700' },
    closed:      { label: 'Closed',      classes: 'bg-gray-100 text-gray-500' },
    new:         { label: 'New',         classes: 'bg-blue-100 text-blue-700' },
    reviewed:    { label: 'Reviewed',    classes: 'bg-yellow-100 text-yellow-700' },
    shortlisted: { label: 'Shortlisted', classes: 'bg-purple-100 text-purple-700' },
    rejected:    { label: 'Rejected',    classes: 'bg-red-100 text-red-600' },
};

const StatusBadge = ({ status }) => {
    const { label, classes } = STATUS_CONFIG[status] ?? { label: status, classes: 'bg-gray-100 text-gray-600' };
    return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${classes}`}>
            {label}
        </span>
    );
};

const fadeUp = {
    hidden: { opacity: 0, y: 20 },
    show: (i) => ({ opacity: 1, y: 0, transition: { delay: i * 0.07, duration: 0.4 } }),
};

// ─── Main component ───────────────────────────────────────────────────────────
const EmployerDashboard = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [mobileOpen, setMobileOpen] = useState(false);

    // Replace with real auth context later
    const user = { fullName: 'John Doe', companyName: 'Sampath Consultancy' };
    const today = new Date().toLocaleDateString('en-IN', {
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
    });

    // ── Sidebar content (shared between desktop & mobile drawer) ─────────────
    const SidebarContent = () => (
        <div className="flex flex-col h-full">
            {/* Logo */}
            <div
                className="flex items-center space-x-3 px-6 py-5 border-b border-gray-100 cursor-pointer"
                onClick={() => navigate('/')}
            >
                <div className="w-9 h-9 bg-linear-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center shrink-0">
                    <Briefcase className="w-5 h-5 text-white" />
                </div>
                <div>
                    <p className="font-bold text-base text-gray-900 leading-tight">Sampath Consultancy</p>
                    <p className="text-xs text-gray-400 font-medium tracking-wide">Employer Portal</p>
                </div>
            </div>

            {/* User info */}
            <div className="px-6 py-4 border-b border-gray-100">
                <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-full bg-linear-to-br from-blue-100 to-purple-100 flex items-center justify-center shrink-0">
                        <span className="text-blue-700 font-bold text-sm">
                            {user.fullName?.charAt(0) ?? 'E'}
                        </span>
                    </div>
                    <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate">{user.fullName}</p>
                        <p className="text-xs text-gray-500 truncate">{user.companyName}</p>
                    </div>
                </div>
            </div>

            {/* Nav links */}
            <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
                {NAVIGATION_MENU.map((item) => {
                    const Icon = item.icon;
                    const isActive = location.pathname === `/${item.id}`;
                    return (
                        <motion.button
                            key={item.id}
                            whileHover={{ x: 2 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => { navigate(`/${item.id}`); setMobileOpen(false); }}
                            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group
                                ${isActive
                                    ? 'bg-linear-to-r from-blue-600 to-purple-600 text-white shadow-md shadow-blue-100'
                                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                                }`}
                        >
                            <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-white' : 'text-gray-400 group-hover:text-gray-600'}`} />
                            <span className="flex-1 text-left">{item.name}</span>
                            {isActive && <ChevronRight className="w-4 h-4 text-white/70" />}
                        </motion.button>
                    );
                })}
            </nav>

            {/* Logout */}
            <div className="px-4 py-4 border-t border-gray-100">
                <button
                    onClick={() => navigate('/login')}
                    className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium text-gray-500 hover:bg-red-50 hover:text-red-600 transition-all duration-200 group"
                >
                    <LogOut className="w-5 h-5 shrink-0 group-hover:text-red-500" />
                    <span>Logout</span>
                </button>
            </div>
        </div>
    );

    return (
        <div className="flex min-h-screen bg-gray-50">

            {/* ── Desktop sidebar ─────────────────────────────────────────── */}
            <aside className="hidden lg:flex flex-col w-64 bg-white border-r border-gray-200 h-screen sticky top-0 shrink-0">
                <SidebarContent />
            </aside>

            {/* ── Mobile top bar ───────────────────────────────────────────── */}
            <div className="lg:hidden fixed top-0 left-0 right-0 z-40 bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
                <div className="flex items-center space-x-2 cursor-pointer" onClick={() => navigate('/')}>
                    <div className="w-8 h-8 bg-linear-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                        <Briefcase className="w-4 h-4 text-white" />
                    </div>
                    <span className="font-bold text-gray-900">Sampath Consultancy</span>
                </div>
                <button onClick={() => setMobileOpen(true)} className="p-2 rounded-lg hover:bg-gray-100 transition-colors">
                    <Menu className="w-5 h-5 text-gray-700" />
                </button>
            </div>

            {/* ── Mobile drawer ────────────────────────────────────────────── */}
            <AnimatePresence>
                {mobileOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            onClick={() => setMobileOpen(false)}
                            className="lg:hidden fixed inset-0 bg-black/40 z-40"
                        />
                        <motion.aside
                            initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }}
                            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                            className="lg:hidden fixed top-0 left-0 bottom-0 w-72 bg-white z-50 shadow-2xl flex flex-col"
                        >
                            <div className="absolute top-4 right-4">
                                <button onClick={() => setMobileOpen(false)} className="p-2 rounded-lg hover:bg-gray-100">
                                    <X className="w-5 h-5 text-gray-600" />
                                </button>
                            </div>
                            <SidebarContent />
                        </motion.aside>
                    </>
                )}
            </AnimatePresence>

            {/* ── Main content ─────────────────────────────────────────────── */}
            <main className="flex-1 overflow-y-auto lg:px-8 lg:py-8 px-4 py-6 pt-20 lg:pt-8">

                {/* Page header */}
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8"
                >
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">
                            Welcome back, {user.fullName.split(' ')[0]} 👋
                        </h1>
                        <p className="text-sm text-gray-500 mt-1 flex items-center gap-1.5">
                            <Calendar className="w-4 h-4" /> {today}
                        </p>
                    </div>
                    <motion.button
                        whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                        onClick={() => navigate('/post-job')}
                        className="flex items-center space-x-2 bg-linear-to-r from-blue-600 to-purple-600 text-white px-5 py-2.5 rounded-xl font-semibold text-sm shadow-md hover:shadow-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-300 self-start sm:self-auto"
                    >
                        <Plus className="w-4 h-4" />
                        <span>Post a New Job</span>
                    </motion.button>
                </motion.div>

                {/* Stat cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
                    {MOCK_STATS.map((stat, i) => {
                        const Icon = stat.icon;
                        return (
                            <motion.div
                                key={stat.label}
                                custom={i} initial="hidden" animate="show" variants={fadeUp}
                                className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-200"
                            >
                                <div className="flex items-start justify-between mb-4">
                                    <div className={`w-11 h-11 rounded-xl ${stat.bg} flex items-center justify-center`}>
                                        <Icon className={`w-5 h-5 ${stat.iconColor}`} />
                                    </div>
                                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${stat.positive === true ? 'bg-emerald-50 text-emerald-600' : stat.positive === false ? 'bg-red-50 text-red-500' : 'bg-amber-50 text-amber-600'}`}>
                                        {stat.change}
                                    </span>
                                </div>
                                <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
                                <p className="text-sm text-gray-500 mt-1">{stat.label}</p>
                            </motion.div>
                        );
                    })}
                </div>

                {/* Jobs + Applicants */}
                <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">

                    {/* Recent Job Listings */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.3 }}
                        className="xl:col-span-3 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
                    >
                        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                            <div className="flex items-center space-x-2">
                                <Briefcase className="w-5 h-5 text-blue-600" />
                                <h2 className="font-semibold text-gray-900">Recent Job Listings</h2>
                            </div>
                            <button
                                onClick={() => navigate('/manage-jobs')}
                                className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1 hover:gap-2 transition-all"
                            >
                                View all <ArrowRight className="w-4 h-4" />
                            </button>
                        </div>
                        <div className="divide-y divide-gray-50">
                            {MOCK_JOBS.map((job, i) => (
                                <motion.div
                                    key={job.id} custom={i} initial="hidden" animate="show" variants={fadeUp}
                                    className="px-6 py-4 hover:bg-gray-50/60 transition-colors duration-150 cursor-pointer"
                                    onClick={() => navigate('/manage-jobs')}
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <p className="font-semibold text-gray-900 text-sm">{job.title}</p>
                                                <StatusBadge status={job.status} />
                                            </div>
                                            <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-500 flex-wrap">
                                                <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {job.location}</span>
                                                <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {job.type}</span>
                                                <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {job.postedDate}</span>
                                            </div>
                                        </div>
                                        <div className="text-right shrink-0">
                                            <p className="text-lg font-bold text-gray-900">{job.applicants}</p>
                                            <p className="text-xs text-gray-400">applicants</p>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>

                    {/* Recent Applicants */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.4 }}
                        className="xl:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
                    >
                        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                            <div className="flex items-center space-x-2">
                                <Users className="w-5 h-5 text-purple-600" />
                                <h2 className="font-semibold text-gray-900">Recent Applicants</h2>
                            </div>
                            <button
                                onClick={() => navigate('/applicants')}
                                className="text-sm text-purple-600 hover:text-purple-700 font-medium flex items-center gap-1 hover:gap-2 transition-all"
                            >
                                View all <ArrowRight className="w-4 h-4" />
                            </button>
                        </div>
                        <div className="divide-y divide-gray-50">
                            {MOCK_APPLICANTS.map((applicant, i) => (
                                <motion.div
                                    key={applicant.id} custom={i} initial="hidden" animate="show" variants={fadeUp}
                                    className="px-6 py-3.5 hover:bg-gray-50/60 transition-colors duration-150 cursor-pointer"
                                    onClick={() => navigate('/applicants')}
                                >
                                    <div className="flex items-center gap-3">
                                        <div className={`w-9 h-9 rounded-full bg-linear-to-br ${applicant.avatarColor} flex items-center justify-center shrink-0`}>
                                            <span className="text-white text-xs font-bold">{applicant.avatar}</span>
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-semibold text-gray-900 truncate">{applicant.name}</p>
                                            <p className="text-xs text-gray-500 truncate">{applicant.role}</p>
                                        </div>
                                        <div className="text-right shrink-0">
                                            <StatusBadge status={applicant.status} />
                                            <p className="text-xs text-gray-400 mt-1">{applicant.appliedDate}</p>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>
                </div>

                {/* CTA banner */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.5 }}
                    className="mt-6 bg-linear-to-r from-blue-600 to-purple-600 rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4"
                >
                    <div className="text-white">
                        <h3 className="font-bold text-lg">Complete your company profile</h3>
                        <p className="text-blue-100 text-sm mt-0.5">A complete profile gets 3× more applicant views.</p>
                    </div>
                    <motion.button
                        whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                        onClick={() => navigate('/company-profile')}
                        className="flex items-center gap-2 bg-white text-blue-600 font-semibold px-5 py-2.5 rounded-xl text-sm shadow hover:shadow-md transition-all shrink-0"
                    >
                        <Building2 className="w-4 h-4" />
                        Edit Profile
                        <ArrowRight className="w-4 h-4" />
                    </motion.button>
                </motion.div>

            </main>
        </div>
    );
};

export default EmployerDashboard;