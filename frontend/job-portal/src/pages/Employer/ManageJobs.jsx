import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, MapPin, Clock, Users, Pencil, Trash2, ToggleLeft, ToggleRight, Briefcase, AlertCircle, Loader } from 'lucide-react';
import EmployerDashboard from './EmployerDashboard';
import axiosInstance from '../../utils/axiosInstance';
import toast from 'react-hot-toast';

const ManageJobs = () => {
    const navigate = useNavigate();
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionId, setActionId] = useState(null); // tracks which job is being acted on

    const fetchJobs = async () => {
        try {
            const { data } = await axiosInstance.get('/jobs/employer/my-jobs');
            setJobs(data.jobs);
        } catch {
            toast.error('Failed to load jobs');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchJobs(); }, []);

    const handleToggle = async (job) => {
        setActionId(job._id);
        try {
            const { data } = await axiosInstance.put(`/jobs/${job._id}`, { isClosed: !job.isClosed });
            setJobs(prev => prev.map(j => j._id === job._id ? data.job : j));
            toast.success(data.job.isClosed ? 'Job closed' : 'Job reopened');
        } catch {
            toast.error('Failed to update job status');
        } finally {
            setActionId(null);
        }
    };

    const handleDelete = async (jobId) => {
        if (!window.confirm('Delete this job? This cannot be undone.')) return;
        setActionId(jobId);
        try {
            await axiosInstance.delete(`/jobs/${jobId}`);
            setJobs(prev => prev.filter(j => j._id !== jobId));
            toast.success('Job deleted');
        } catch {
            toast.error('Failed to delete job');
        } finally {
            setActionId(null);
        }
    };

    const typeColor = {
        'full-time': 'bg-blue-100 text-blue-700',
        'part-time': 'bg-purple-100 text-purple-700',
        remote: 'bg-emerald-100 text-emerald-700',
        contract: 'bg-orange-100 text-orange-700',
        internship: 'bg-pink-100 text-pink-700',
    };

    return (
        <EmployerDashboard>
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Manage Jobs</h1>
                    <p className="text-sm text-gray-500 mt-1">{jobs.length} job{jobs.length !== 1 ? 's' : ''} posted</p>
                </div>
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                    onClick={() => navigate('/post-job')}
                    className="flex items-center gap-2 bg-linear-to-r from-blue-600 to-purple-600 text-white px-5 py-2.5 rounded-xl font-semibold text-sm shadow-md hover:shadow-lg hover:from-blue-700 hover:to-purple-700 transition-all self-start">
                    <Plus className="w-4 h-4" /> Post New Job
                </motion.button>
            </div>

            {/* Loading */}
            {loading && (
                <div className="flex justify-center items-center h-64">
                    <Loader className="w-7 h-7 text-blue-600 animate-spin" />
                </div>
            )}

            {/* Empty */}
            {!loading && jobs.length === 0 && (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-16 text-center">
                    <Briefcase className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-700 mb-2">No jobs posted yet</h3>
                    <p className="text-gray-500 text-sm mb-6">Create your first job listing to start finding candidates.</p>
                    <button onClick={() => navigate('/post-job')}
                        className="bg-linear-to-r from-blue-600 to-purple-600 text-white px-6 py-2.5 rounded-xl font-semibold text-sm">
                        Post a Job
                    </button>
                </div>
            )}

            {/* Jobs list */}
            {!loading && jobs.length > 0 && (
                <div className="space-y-4">
                    {jobs.map((job, i) => (
                        <motion.div key={job._id}
                            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.05 }}
                            className={`bg-white rounded-2xl border shadow-sm p-6 transition-opacity ${job.isClosed ? 'opacity-60 border-gray-100' : 'border-gray-100'}`}
                        >
                            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <h3 className="font-bold text-gray-900">{job.title}</h3>
                                        <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${typeColor[job.type] ?? 'bg-gray-100 text-gray-600'}`}>
                                            {job.type}
                                        </span>
                                        {job.isClosed && (
                                            <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-red-100 text-red-600">Closed</span>
                                        )}
                                    </div>
                                    <div className="flex flex-wrap gap-4 mt-2 text-xs text-gray-500">
                                        {job.location && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{job.location}</span>}
                                        {job.category && <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{job.category}</span>}
                                        {(job.salaryMin || job.salaryMax) && (
                                            <span className="flex items-center gap-1">
                                                ₹{job.salaryMin?.toLocaleString() ?? '—'} – ₹{job.salaryMax?.toLocaleString() ?? '—'} /yr
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-xs text-gray-400 mt-2">
                                        Posted {new Date(job.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                    </p>
                                </div>

                                {/* Actions */}
                                <div className="flex items-center gap-2 shrink-0">
                                    <button onClick={() => navigate(`/applicants?jobId=${job._id}`)}
                                        className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-200 text-xs font-medium text-gray-600 hover:bg-gray-50 transition-colors">
                                        <Users className="w-3.5 h-3.5" /> Applicants
                                    </button>
                                    <button onClick={() => handleToggle(job)} disabled={actionId === job._id}
                                        title={job.isClosed ? 'Reopen' : 'Close'}
                                        className="p-2 rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 transition-colors disabled:opacity-50">
                                        {job.isClosed
                                            ? <ToggleLeft className="w-4 h-4 text-gray-400" />
                                            : <ToggleRight className="w-4 h-4 text-emerald-500" />}
                                    </button>
                                    <button onClick={() => handleDelete(job._id)} disabled={actionId === job._id}
                                        className="p-2 rounded-lg border border-red-100 text-red-400 hover:bg-red-50 transition-colors disabled:opacity-50">
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}
        </EmployerDashboard>
    );
};

export default ManageJobs;