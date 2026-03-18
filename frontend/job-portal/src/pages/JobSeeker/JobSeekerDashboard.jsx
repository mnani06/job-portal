import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, MapPin, Briefcase, Clock, DollarSign, Bookmark, BookmarkCheck, SlidersHorizontal, X, Loader, ChevronLeft, ChevronRight } from 'lucide-react';
import axiosInstance from '../../utils/axiosInstance';
import { useAuth } from '../../context/AuthContext';
import { CATEGORIES, JOB_TYPES } from '../../utils/data';
import toast from 'react-hot-toast';

const JobSeekerDashboard = () => {
    const navigate = useNavigate();
    const { user } = useAuth();

    const [jobs, setJobs] = useState([]);
    const [savedIds, setSavedIds] = useState(new Set());
    const [loading, setLoading] = useState(true);
    const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
    const [showFilters, setShowFilters] = useState(false);

    const [filters, setFilters] = useState({ search: '', location: '', category: '', type: '' });
    const [appliedFilters, setAppliedFilters] = useState({ search: '', location: '', category: '', type: '' });

    const fetchJobs = useCallback(async (page = 1) => {
        setLoading(true);
        try {
            const params = new URLSearchParams({ page, limit: 9, ...appliedFilters });
            Object.keys(appliedFilters).forEach(k => { if (!appliedFilters[k]) params.delete(k); });
            const { data } = await axiosInstance.get(`/jobs?${params}`);
            setJobs(data.jobs);
            setPagination({ page: data.page, pages: data.pages, total: data.total });
        } catch {
            toast.error('Failed to load jobs');
        } finally {
            setLoading(false);
        }
    }, [appliedFilters]);

    useEffect(() => { fetchJobs(1); }, [fetchJobs]);

    // Load saved job IDs for the current user
    useEffect(() => {
        if (!user || user.role !== 'jobseeker') return;
        axiosInstance.get('/applications/saved')
            .then(({ data }) => setSavedIds(new Set(data.savedJobs.map(s => s.job._id))))
            .catch(() => {});
    }, [user]);

    const handleSearch = (e) => {
        e.preventDefault();
        setAppliedFilters({ ...filters });
    };

    const clearFilters = () => {
        const empty = { search: '', location: '', category: '', type: '' };
        setFilters(empty);
        setAppliedFilters(empty);
    };

    const toggleSave = async (jobId, e) => {
        e.stopPropagation();
        if (!user) { navigate('/login'); return; }
        if (user.role !== 'jobseeker') { toast.error('Only job seekers can save jobs'); return; }

        const isSaved = savedIds.has(jobId);
        try {
            if (isSaved) {
                await axiosInstance.delete(`/applications/saved/${jobId}`);
                setSavedIds(prev => { const s = new Set(prev); s.delete(jobId); return s; });
                toast.success('Job removed from saved');
            } else {
                await axiosInstance.post(`/applications/saved/${jobId}`);
                setSavedIds(prev => new Set([...prev, jobId]));
                toast.success('Job saved!');
            }
        } catch (err) {
            toast.error(err.response?.data?.message || 'Action failed');
        }
    };

    const typeColor = {
        'full-time': 'bg-blue-100 text-blue-700',
        'part-time': 'bg-purple-100 text-purple-700',
        remote: 'bg-emerald-100 text-emerald-700',
        contract: 'bg-orange-100 text-orange-700',
        internship: 'bg-pink-100 text-pink-700',
    };

    const activeFilterCount = Object.values(appliedFilters).filter(Boolean).length;

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white border-b border-gray-200 px-4 py-4 sticky top-0 z-20">
                <div className="max-w-6xl mx-auto flex items-center gap-3">
                    <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
                        <div className="w-8 h-8 bg-linear-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                            <Briefcase className="w-4 h-4 text-white" />
                        </div>
                        <span className="font-bold text-gray-900 hidden sm:block">Sampath Consultancy</span>
                    </div>
                    <div className="flex-1" />
                    {user
                        ? <button onClick={() => navigate('/profile')} className="text-sm font-medium text-gray-600 hover:text-gray-900">My Profile</button>
                        : <><a href="/login" className="text-sm font-medium text-gray-600 hover:text-gray-900 px-3 py-1.5">Login</a>
                           <a href="/signup" className="text-sm font-medium bg-linear-to-r from-blue-600 to-purple-600 text-white px-4 py-1.5 rounded-lg">Sign Up</a></>
                    }
                </div>
            </div>

            <div className="max-w-6xl mx-auto px-4 py-8">
                {/* Hero search */}
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">Find Your Next Opportunity</h1>
                    <p className="text-gray-500">{pagination.total} jobs available right now</p>
                </div>

                {/* Search bar */}
                <form onSubmit={handleSearch} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6">
                    <div className="flex flex-col sm:flex-row gap-3">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                            <input value={filters.search} onChange={e => setFilters(p => ({ ...p, search: e.target.value }))}
                                placeholder="Job title or keyword..." className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                        </div>
                        <div className="relative sm:w-52">
                            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                            <input value={filters.location} onChange={e => setFilters(p => ({ ...p, location: e.target.value }))}
                                placeholder="Location..." className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                        </div>
                        <button type="button" onClick={() => setShowFilters(p => !p)}
                            className={`relative flex items-center gap-2 px-4 py-3 rounded-xl border text-sm font-medium transition-colors ${showFilters ? 'border-blue-500 text-blue-600 bg-blue-50' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
                            <SlidersHorizontal className="w-4 h-4" /> Filters
                            {activeFilterCount > 0 && <span className="absolute -top-1 -right-1 w-4 h-4 bg-blue-600 text-white text-xs rounded-full flex items-center justify-center">{activeFilterCount}</span>}
                        </button>
                        <button type="submit" className="bg-linear-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-xl font-semibold text-sm hover:from-blue-700 hover:to-purple-700 transition-all">
                            Search
                        </button>
                    </div>

                    {/* Expandable filters */}
                    {showFilters && (
                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
                            className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4 pt-4 border-t border-gray-100">
                            <select value={filters.category} onChange={e => setFilters(p => ({ ...p, category: e.target.value }))}
                                className="px-4 py-3 rounded-xl border border-gray-200 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
                                <option value="">All Categories</option>
                                {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                            </select>
                            <select value={filters.type} onChange={e => setFilters(p => ({ ...p, type: e.target.value }))}
                                className="px-4 py-3 rounded-xl border border-gray-200 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
                                <option value="">All Types</option>
                                {JOB_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                            </select>
                            {activeFilterCount > 0 && (
                                <button type="button" onClick={clearFilters}
                                    className="sm:col-span-2 flex items-center justify-center gap-1 text-sm text-red-500 hover:text-red-600 font-medium">
                                    <X className="w-4 h-4" /> Clear all filters
                                </button>
                            )}
                        </motion.div>
                    )}
                </form>

                {/* Jobs grid */}
                {loading ? (
                    <div className="flex justify-center items-center h-64">
                        <Loader className="w-7 h-7 text-blue-600 animate-spin" />
                    </div>
                ) : jobs.length === 0 ? (
                    <div className="text-center py-20">
                        <Briefcase className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-gray-700 mb-2">No jobs found</h3>
                        <p className="text-gray-500 text-sm">Try adjusting your search or filters.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                        {jobs.map((job, i) => (
                            <motion.div key={job._id}
                                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                                onClick={() => navigate(`/job/${job._id}`)}
                                className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md hover:border-blue-100 transition-all cursor-pointer group"
                            >
                                {/* Company logo + name */}
                                <div className="flex items-start justify-between mb-3">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl bg-linear-to-br from-blue-50 to-purple-50 flex items-center justify-center shrink-0 overflow-hidden">
                                            {job.company?.companyLogo
                                                ? <img src={`http://localhost:5000${job.company.companyLogo}`} alt="" className="w-full h-full object-cover" />
                                                : <Briefcase className="w-5 h-5 text-blue-400" />}
                                        </div>
                                        <p className="text-xs font-medium text-gray-500 truncate max-w-[120px]">
                                            {job.company?.companyName || job.company?.name}
                                        </p>
                                    </div>
                                    <button onClick={(e) => toggleSave(job._id, e)}
                                        className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors text-gray-400 hover:text-blue-600">
                                        {savedIds.has(job._id)
                                            ? <BookmarkCheck className="w-4 h-4 text-blue-600" />
                                            : <Bookmark className="w-4 h-4" />}
                                    </button>
                                </div>

                                <h3 className="font-bold text-gray-900 text-sm mb-2 group-hover:text-blue-600 transition-colors line-clamp-2">
                                    {job.title}
                                </h3>

                                <div className="flex flex-wrap gap-2 mb-3">
                                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${typeColor[job.type] ?? 'bg-gray-100 text-gray-600'}`}>
                                        {job.type}
                                    </span>
                                    {job.category && <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">{job.category}</span>}
                                </div>

                                <div className="space-y-1.5 text-xs text-gray-500">
                                    {job.location && <p className="flex items-center gap-1.5"><MapPin className="w-3 h-3 shrink-0" />{job.location}</p>}
                                    {(job.salaryMin || job.salaryMax) && (
                                        <p className="flex items-center gap-1.5">
                                            <DollarSign className="w-3 h-3 shrink-0" />
                                            ₹{job.salaryMin?.toLocaleString() ?? '—'} – ₹{job.salaryMax?.toLocaleString() ?? '—'} /yr
                                        </p>
                                    )}
                                    <p className="flex items-center gap-1.5">
                                        <Clock className="w-3 h-3 shrink-0" />
                                        {new Date(job.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                                    </p>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}

                {/* Pagination */}
                {!loading && pagination.pages > 1 && (
                    <div className="flex items-center justify-center gap-3 mt-8">
                        <button onClick={() => fetchJobs(pagination.page - 1)} disabled={pagination.page === 1}
                            className="p-2 rounded-xl border border-gray-200 hover:bg-gray-50 disabled:opacity-40 transition-colors">
                            <ChevronLeft className="w-4 h-4 text-gray-600" />
                        </button>
                        <span className="text-sm text-gray-600 font-medium">Page {pagination.page} of {pagination.pages}</span>
                        <button onClick={() => fetchJobs(pagination.page + 1)} disabled={pagination.page === pagination.pages}
                            className="p-2 rounded-xl border border-gray-200 hover:bg-gray-50 disabled:opacity-40 transition-colors">
                            <ChevronRight className="w-4 h-4 text-gray-600" />
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default JobSeekerDashboard;