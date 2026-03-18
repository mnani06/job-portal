import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Bookmark, MapPin, DollarSign, Clock, Briefcase, Trash2, Loader, ArrowLeft } from 'lucide-react';
import axiosInstance from '../../utils/axiosInstance';
import toast from 'react-hot-toast';

const SavedJobs = () => {
    const navigate = useNavigate();
    const [savedJobs, setSavedJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [removingId, setRemovingId] = useState(null);

    useEffect(() => {
        axiosInstance.get('/applications/saved')
            .then(({ data }) => setSavedJobs(data.savedJobs))
            .catch(() => toast.error('Failed to load saved jobs'))
            .finally(() => setLoading(false));
    }, []);

    const handleRemove = async (jobId, e) => {
        e.stopPropagation();
        setRemovingId(jobId);
        try {
            await axiosInstance.delete(`/applications/saved/${jobId}`);
            setSavedJobs(prev => prev.filter(s => s.job._id !== jobId));
            toast.success('Removed from saved');
        } catch {
            toast.error('Failed to remove');
        } finally {
            setRemovingId(null);
        }
    };

    const typeColor = { 'full-time': 'bg-blue-100 text-blue-700', 'part-time': 'bg-purple-100 text-purple-700', remote: 'bg-emerald-100 text-emerald-700', contract: 'bg-orange-100 text-orange-700', internship: 'bg-pink-100 text-pink-700' };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white border-b border-gray-200 px-4 py-4 sticky top-0 z-20">
                <div className="max-w-3xl mx-auto flex items-center gap-3">
                    <button onClick={() => navigate('/find-jobs')} className="p-2 rounded-xl hover:bg-gray-100 transition-colors">
                        <ArrowLeft className="w-5 h-5 text-gray-600" />
                    </button>
                    <span className="font-bold text-gray-900">Saved Jobs</span>
                </div>
            </div>

            <div className="max-w-3xl mx-auto px-4 py-8">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Saved Jobs</h1>
                        <p className="text-sm text-gray-500 mt-1">{savedJobs.length} job{savedJobs.length !== 1 ? 's' : ''} saved</p>
                    </div>
                </div>

                {loading && (
                    <div className="flex justify-center items-center h-64">
                        <Loader className="w-7 h-7 text-blue-600 animate-spin" />
                    </div>
                )}

                {!loading && savedJobs.length === 0 && (
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-16 text-center">
                        <Bookmark className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-gray-700 mb-2">No saved jobs yet</h3>
                        <p className="text-gray-500 text-sm mb-6">Browse jobs and bookmark the ones that interest you.</p>
                        <button onClick={() => navigate('/find-jobs')}
                            className="bg-linear-to-r from-blue-600 to-purple-600 text-white px-6 py-2.5 rounded-xl font-semibold text-sm">
                            Browse Jobs
                        </button>
                    </div>
                )}

                {!loading && savedJobs.length > 0 && (
                    <div className="space-y-4">
                        {savedJobs.map(({ job, _id: savedId }, i) => (
                            <motion.div key={savedId}
                                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                                onClick={() => navigate(`/job/${job._id}`)}
                                className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md hover:border-blue-100 transition-all cursor-pointer"
                            >
                                <div className="flex items-start justify-between gap-4">
                                    <div className="flex items-start gap-3 flex-1 min-w-0">
                                        <div className="w-11 h-11 rounded-xl bg-linear-to-br from-blue-50 to-purple-50 flex items-center justify-center shrink-0 overflow-hidden">
                                            {job.company?.companyLogo
                                                ? <img src={`http://localhost:5000${job.company.companyLogo}`} alt="" className="w-full h-full object-cover" />
                                                : <Briefcase className="w-5 h-5 text-blue-400" />}
                                        </div>
                                        <div className="min-w-0">
                                            <h3 className="font-bold text-gray-900 text-sm truncate">{job.title}</h3>
                                            <p className="text-xs text-gray-500 mt-0.5">{job.company?.companyName || job.company?.name}</p>
                                            <div className="flex flex-wrap gap-3 mt-2 text-xs text-gray-500">
                                                {job.location && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{job.location}</span>}
                                                {(job.salaryMin || job.salaryMax) && <span className="flex items-center gap-1"><DollarSign className="w-3 h-3" />₹{job.salaryMin?.toLocaleString()} – ₹{job.salaryMax?.toLocaleString()}</span>}
                                                <span className={`px-2 py-0.5 rounded-full font-medium ${typeColor[job.type] ?? 'bg-gray-100 text-gray-600'}`}>{job.type}</span>
                                                {job.isClosed && <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-600 font-medium">Closed</span>}
                                            </div>
                                        </div>
                                    </div>
                                    <button onClick={(e) => handleRemove(job._id, e)} disabled={removingId === job._id}
                                        className="p-2 rounded-xl border border-red-100 text-red-400 hover:bg-red-50 transition-colors shrink-0 disabled:opacity-40">
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default SavedJobs;