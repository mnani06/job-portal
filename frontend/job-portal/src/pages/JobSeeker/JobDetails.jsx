import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, Briefcase, DollarSign, Clock, Building2, ArrowLeft, Upload, CheckCircle, Loader, Bookmark, BookmarkCheck, AlertCircle } from 'lucide-react';
import axiosInstance from '../../utils/axiosInstance';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const JobDetails = () => {
    const { jobId } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();

    const [job, setJob] = useState(null);
    const [loading, setLoading] = useState(true);
    const [applying, setApplying] = useState(false);
    const [applied, setApplied] = useState(false);
    const [saved, setSaved] = useState(false);
    const [resumeFile, setResumeFile] = useState(null);
    const [showApplyModal, setShowApplyModal] = useState(false);

    useEffect(() => {
        axiosInstance.get(`/jobs/${jobId}`)
            .then(({ data }) => setJob(data.job))
            .catch(() => toast.error('Job not found'))
            .finally(() => setLoading(false));

        if (user?.role === 'jobseeker') {
            axiosInstance.get('/applications/saved')
                .then(({ data }) => setSaved(data.savedJobs.some(s => s.job._id === jobId)))
                .catch(() => {});
            axiosInstance.get('/applications/my-applications')
                .then(({ data }) => setApplied(data.applications.some(a => a.job._id === jobId)))
                .catch(() => {});
        }
    }, [jobId, user]);

    const handleApply = async () => {
        if (!user) { navigate('/login', { state: { from: { pathname: `/job/${jobId}` } } }); return; }
        if (user.role !== 'jobseeker') { toast.error('Only job seekers can apply'); return; }

        // If user has a resume on profile, apply directly; else show upload modal
        if (user.resume && !resumeFile) {
            submitApplication(null);
        } else {
            setShowApplyModal(true);
        }
    };

    const submitApplication = async (file) => {
        setApplying(true);
        setShowApplyModal(false);
        try {
            const formData = new FormData();
            if (file) formData.append('resume', file);
            await axiosInstance.post(`/applications/${jobId}`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            setApplied(true);
            toast.success('Application submitted!');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to apply');
        } finally {
            setApplying(false);
        }
    };

    const toggleSave = async () => {
        if (!user) { navigate('/login'); return; }
        if (user.role !== 'jobseeker') { toast.error('Only job seekers can save jobs'); return; }
        try {
            if (saved) {
                await axiosInstance.delete(`/applications/saved/${jobId}`);
                setSaved(false); toast.success('Removed from saved');
            } else {
                await axiosInstance.post(`/applications/saved/${jobId}`);
                setSaved(true); toast.success('Job saved!');
            }
        } catch (err) {
            toast.error(err.response?.data?.message || 'Action failed');
        }
    };

    const typeColor = { 'full-time': 'bg-blue-100 text-blue-700', 'part-time': 'bg-purple-100 text-purple-700', remote: 'bg-emerald-100 text-emerald-700', contract: 'bg-orange-100 text-orange-700', internship: 'bg-pink-100 text-pink-700' };

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <Loader className="w-7 h-7 text-blue-600 animate-spin" />
        </div>
    );

    if (!job) return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 gap-4">
            <AlertCircle className="w-12 h-12 text-gray-300" />
            <p className="text-gray-500">Job not found.</p>
            <button onClick={() => navigate('/find-jobs')} className="text-blue-600 font-medium text-sm">Browse Jobs</button>
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Nav */}
            <div className="bg-white border-b border-gray-200 px-4 py-4 sticky top-0 z-20">
                <div className="max-w-4xl mx-auto flex items-center gap-3">
                    <button onClick={() => navigate(-1)} className="p-2 rounded-xl hover:bg-gray-100 transition-colors">
                        <ArrowLeft className="w-5 h-5 text-gray-600" />
                    </button>
                    <span className="font-semibold text-gray-900 truncate">{job.title}</span>
                </div>
            </div>

            <div className="max-w-4xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main content */}
                <div className="lg:col-span-2 space-y-6">
                    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                        className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                        {/* Title + company */}
                        <div className="flex items-start gap-4 mb-4">
                            <div className="w-14 h-14 rounded-2xl bg-linear-to-br from-blue-50 to-purple-50 flex items-center justify-center shrink-0 overflow-hidden">
                                {job.company?.companyLogo
                                    ? <img src={`http://localhost:5000${job.company.companyLogo}`} alt="" className="w-full h-full object-cover" />
                                    : <Building2 className="w-7 h-7 text-blue-400" />}
                            </div>
                            <div>
                                <h1 className="text-xl font-bold text-gray-900">{job.title}</h1>
                                <p className="text-gray-500 text-sm mt-0.5">{job.company?.companyName || job.company?.name}</p>
                            </div>
                        </div>

                        {/* Meta */}
                        <div className="flex flex-wrap gap-2 mb-4">
                            <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${typeColor[job.type] ?? 'bg-gray-100 text-gray-600'}`}>{job.type}</span>
                            {job.category && <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-gray-100 text-gray-600">{job.category}</span>}
                            {job.isClosed && <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-red-100 text-red-600">Closed</span>}
                        </div>

                        <div className="flex flex-wrap gap-4 text-sm text-gray-500 mb-6">
                            {job.location && <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4" />{job.location}</span>}
                            {(job.salaryMin || job.salaryMax) && <span className="flex items-center gap-1.5"><DollarSign className="w-4 h-4" />₹{job.salaryMin?.toLocaleString()} – ₹{job.salaryMax?.toLocaleString()} /yr</span>}
                            <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" />{new Date(job.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                        </div>

                        {/* Description */}
                        <div className="mb-6">
                            <h2 className="font-semibold text-gray-900 mb-3">Job Description</h2>
                            <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">{job.description}</p>
                        </div>

                        {/* Requirements */}
                        <div>
                            <h2 className="font-semibold text-gray-900 mb-3">Requirements</h2>
                            <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">{job.requirements}</p>
                        </div>
                    </motion.div>

                    {/* Company info */}
                    {job.company?.companyDescription && (
                        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                            className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                            <h2 className="font-semibold text-gray-900 mb-3">About {job.company?.companyName}</h2>
                            <p className="text-sm text-gray-600 leading-relaxed">{job.company.companyDescription}</p>
                        </motion.div>
                    )}
                </div>

                {/* Sidebar CTA */}
                <div className="lg:col-span-1">
                    <motion.div initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}
                        className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sticky top-24 space-y-3">
                        <h3 className="font-semibold text-gray-900">Interested in this role?</h3>

                        {applied ? (
                            <div className="flex items-center gap-2 bg-emerald-50 text-emerald-700 px-4 py-3 rounded-xl text-sm font-medium">
                                <CheckCircle className="w-4 h-4 shrink-0" /> Applied Successfully
                            </div>
                        ) : (
                            <motion.button whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}
                                onClick={handleApply} disabled={applying || job.isClosed}
                                className="w-full flex items-center justify-center gap-2 bg-linear-to-r from-blue-600 to-purple-600 text-white py-3 rounded-xl font-semibold text-sm hover:from-blue-700 hover:to-purple-700 transition-all disabled:opacity-50">
                                {applying ? <><Loader className="w-4 h-4 animate-spin" />Applying...</>
                                    : job.isClosed ? 'Position Closed'
                                        : <><Briefcase className="w-4 h-4" />Apply Now</>}
                            </motion.button>
                        )}

                        <button onClick={toggleSave}
                            className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-medium border transition-all
                                ${saved ? 'border-blue-200 bg-blue-50 text-blue-600' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
                            {saved ? <><BookmarkCheck className="w-4 h-4" />Saved</> : <><Bookmark className="w-4 h-4" />Save Job</>}
                        </button>

                        <div className="pt-2 border-t border-gray-100 space-y-2 text-xs text-gray-500">
                            {job.location && <p className="flex items-center gap-2"><MapPin className="w-3.5 h-3.5" />{job.location}</p>}
                            {job.type && <p className="flex items-center gap-2"><Briefcase className="w-3.5 h-3.5" />{job.type}</p>}
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* Apply modal - resume upload */}
            {showApplyModal && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                        className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
                        <h3 className="font-bold text-gray-900 text-lg mb-2">Upload Your Resume</h3>
                        <p className="text-sm text-gray-500 mb-4">PDF only, max 5MB</p>

                        <label className="block border-2 border-dashed border-gray-200 rounded-xl p-6 text-center cursor-pointer hover:border-blue-400 transition-colors">
                            <input type="file" accept=".pdf" className="hidden"
                                onChange={e => setResumeFile(e.target.files[0])} />
                            <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                            {resumeFile ? (
                                <p className="text-sm font-medium text-blue-600">{resumeFile.name}</p>
                            ) : (
                                <p className="text-sm text-gray-500">Click to select a PDF</p>
                            )}
                        </label>

                        <div className="flex gap-3 mt-4">
                            <button onClick={() => setShowApplyModal(false)}
                                className="flex-1 py-3 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">
                                Cancel
                            </button>
                            <button onClick={() => submitApplication(resumeFile)} disabled={!resumeFile}
                                className="flex-1 py-3 rounded-xl bg-linear-to-r from-blue-600 to-purple-600 text-white text-sm font-semibold disabled:opacity-50 hover:from-blue-700 hover:to-purple-700 transition-all">
                                Submit Application
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </div>
    );
};

export default JobDetails;