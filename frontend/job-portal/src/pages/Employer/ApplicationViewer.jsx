import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Users, FileText, ChevronDown, Loader, Briefcase } from 'lucide-react';
import EmployerDashboard from './EmployerDashboard';
import axiosInstance from '../../utils/axiosInstance';
import toast from 'react-hot-toast';

const STATUSES = ['Applied', 'In Review', 'Shortlisted', 'Rejected', 'Accepted'];

const STATUS_STYLES = {
    Applied:     'bg-blue-100 text-blue-700',
    'In Review': 'bg-yellow-100 text-yellow-700',
    Shortlisted: 'bg-purple-100 text-purple-700',
    Rejected:    'bg-red-100 text-red-600',
    Accepted:    'bg-emerald-100 text-emerald-700',
};

const ApplicationViewer = () => {
    const location = useLocation();
    const params = new URLSearchParams(location.search);
    const preselectedJobId = params.get('jobId');

    const [jobs, setJobs] = useState([]);
    const [selectedJobId, setSelectedJobId] = useState(preselectedJobId || '');
    const [applications, setApplications] = useState([]);
    const [loadingJobs, setLoadingJobs] = useState(true);
    const [loadingApps, setLoadingApps] = useState(false);
    const [updatingId, setUpdatingId] = useState(null);

    // Load employer's jobs for the dropdown
    useEffect(() => {
        axiosInstance.get('/jobs/employer/my-jobs')
            .then(({ data }) => {
                setJobs(data.jobs);
                if (!preselectedJobId && data.jobs.length > 0) {
                    setSelectedJobId(data.jobs[0]._id);
                }
            })
            .catch(() => toast.error('Failed to load jobs'))
            .finally(() => setLoadingJobs(false));
    }, []);

    // Load applications when selected job changes
    useEffect(() => {
        if (!selectedJobId) return;
        setLoadingApps(true);
        axiosInstance.get(`/applications/job/${selectedJobId}`)
            .then(({ data }) => setApplications(data.applications))
            .catch(() => toast.error('Failed to load applications'))
            .finally(() => setLoadingApps(false));
    }, [selectedJobId]);

    const handleStatusChange = async (appId, status) => {
        setUpdatingId(appId);
        try {
            const { data } = await axiosInstance.put(`/applications/${appId}/status`, { status });
            setApplications(prev => prev.map(a => a._id === appId ? { ...a, status: data.application.status } : a));
            toast.success(`Status updated to ${status}`);
        } catch {
            toast.error('Failed to update status');
        } finally {
            setUpdatingId(null);
        }
    };

    const selectedJob = jobs.find(j => j._id === selectedJobId);

    return (
        <EmployerDashboard>
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-gray-900">Applications</h1>
                <p className="text-sm text-gray-500 mt-1">Review and manage candidate applications</p>
            </div>

            {/* Job selector */}
            {!loadingJobs && jobs.length > 0 && (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 mb-6">
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Viewing applications for</label>
                    <div className="relative">
                        <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <select value={selectedJobId} onChange={e => setSelectedJobId(e.target.value)}
                            className="w-full pl-10 pr-10 py-3 rounded-xl border border-gray-200 bg-white text-sm font-medium text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none">
                            {jobs.map(j => (
                                <option key={j._id} value={j._id}>{j.title}{j.isClosed ? ' (Closed)' : ''}</option>
                            ))}
                        </select>
                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4 pointer-events-none" />
                    </div>
                </div>
            )}

            {/* Loading jobs */}
            {loadingJobs && (
                <div className="flex justify-center items-center h-48">
                    <Loader className="w-6 h-6 text-blue-600 animate-spin" />
                </div>
            )}

            {/* No jobs */}
            {!loadingJobs && jobs.length === 0 && (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-16 text-center">
                    <Briefcase className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">You haven't posted any jobs yet.</p>
                </div>
            )}

            {/* Applications */}
            {!loadingJobs && selectedJobId && (
                <>
                    <div className="flex items-center justify-between mb-4">
                        <p className="text-sm font-semibold text-gray-700">
                            {loadingApps ? 'Loading...' : `${applications.length} applicant${applications.length !== 1 ? 's' : ''}`}
                        </p>
                    </div>

                    {loadingApps && (
                        <div className="flex justify-center items-center h-48">
                            <Loader className="w-6 h-6 text-blue-600 animate-spin" />
                        </div>
                    )}

                    {!loadingApps && applications.length === 0 && (
                        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center">
                            <Users className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                            <p className="text-gray-500">No applications yet for this job.</p>
                        </div>
                    )}

                    {!loadingApps && applications.length > 0 && (
                        <div className="space-y-3">
                            {applications.map((app, i) => (
                                <motion.div key={app._id}
                                    initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.04 }}
                                    className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5"
                                >
                                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                                        {/* Applicant info */}
                                        <div className="flex items-center gap-3">
                                            <div className="w-11 h-11 rounded-full bg-linear-to-br from-blue-100 to-purple-100 flex items-center justify-center shrink-0 overflow-hidden">
                                                {app.applicant?.avatar
                                                    ? <img src={`http://localhost:5000${app.applicant.avatar}`} alt="" className="w-full h-full object-cover" />
                                                    : <span className="text-blue-700 font-bold text-sm">{app.applicant?.name?.charAt(0)}</span>
                                                }
                                            </div>
                                            <div>
                                                <p className="font-semibold text-gray-900 text-sm">{app.applicant?.name}</p>
                                                <p className="text-xs text-gray-500">{app.applicant?.email}</p>
                                                <p className="text-xs text-gray-400 mt-0.5">
                                                    Applied {new Date(app.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Actions */}
                                        <div className="flex items-center gap-3 shrink-0">
                                            {app.resume && (
                                                <a href={`http://localhost:5000${app.resume}`} target="_blank" rel="noopener noreferrer"
                                                    className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-200 text-xs font-medium text-gray-600 hover:bg-gray-50 transition-colors">
                                                    <FileText className="w-3.5 h-3.5" /> Resume
                                                </a>
                                            )}
                                            <div className="relative">
                                                <select value={app.status}
                                                    onChange={e => handleStatusChange(app._id, e.target.value)}
                                                    disabled={updatingId === app._id}
                                                    className={`text-xs font-semibold px-3 py-2 rounded-lg border-0 cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 ${STATUS_STYLES[app.status] ?? 'bg-gray-100 text-gray-600'}`}
                                                >
                                                    {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                                                </select>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    )}
                </>
            )}
        </EmployerDashboard>
    );
};

export default ApplicationViewer;