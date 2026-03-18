import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { User, Upload, Save, Loader, ArrowLeft, FileText, Camera, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import axiosInstance from '../../utils/axiosInstance';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const STATUS_STYLES = {
    Applied: 'bg-blue-100 text-blue-700',
    'In Review': 'bg-yellow-100 text-yellow-700',
    Shortlisted: 'bg-purple-100 text-purple-700',
    Rejected: 'bg-red-100 text-red-600',
    Accepted: 'bg-emerald-100 text-emerald-700',
};

const UserProfile = () => {
    const navigate = useNavigate();
    const { user, updateUser, logout } = useAuth();

    const [form, setForm] = useState({ name: user?.name || '' });
    const [avatarFile, setAvatarFile] = useState(null);
    const [avatarPreview, setAvatarPreview] = useState(user?.avatar ? `http://localhost:5000${user.avatar}` : null);
    const [resumeFile, setResumeFile] = useState(null);
    const [applications, setApplications] = useState([]);
    const [loadingApps, setLoadingApps] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploadingAvatar, setUploadingAvatar] = useState(false);
    const [uploadingResume, setUploadingResume] = useState(false);

    useEffect(() => {
        axiosInstance.get('/applications/my-applications')
            .then(({ data }) => setApplications(data.applications))
            .catch(() => {})
            .finally(() => setLoadingApps(false));
    }, []);

    const handleAvatarChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        if (!['image/jpeg', 'image/png', 'image/jpg'].includes(file.type)) { toast.error('JPG or PNG only'); return; }
        if (file.size > 2 * 1024 * 1024) { toast.error('Max 2MB'); return; }
        setAvatarFile(file);
        const reader = new FileReader();
        reader.onload = e => setAvatarPreview(e.target.result);
        reader.readAsDataURL(file);
    };

    const handleAvatarUpload = async () => {
        if (!avatarFile) return;
        setUploadingAvatar(true);
        try {
            const data = new FormData();
            data.append('avatar', avatarFile);
            const { data: res } = await axiosInstance.put('/users/avatar', data, { headers: { 'Content-Type': 'multipart/form-data' } });
            updateUser(res.user);
            setAvatarFile(null);
            toast.success('Avatar updated!');
        } catch { toast.error('Failed to upload avatar'); }
        finally { setUploadingAvatar(false); }
    };

    const handleResumeUpload = async () => {
        if (!resumeFile) return;
        setUploadingResume(true);
        try {
            const data = new FormData();
            data.append('resume', resumeFile);
            const { data: res } = await axiosInstance.put('/users/resume', data, { headers: { 'Content-Type': 'multipart/form-data' } });
            updateUser(res.user);
            setResumeFile(null);
            toast.success('Resume uploaded!');
        } catch { toast.error('Failed to upload resume'); }
        finally { setUploadingResume(false); }
    };

    const handleSaveName = async () => {
        if (!form.name.trim()) { toast.error('Name is required'); return; }
        setSaving(true);
        try {
            const { data } = await axiosInstance.put('/users/profile', { name: form.name });
            updateUser(data.user);
            toast.success('Profile updated!');
        } catch { toast.error('Failed to update profile'); }
        finally { setSaving(false); }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white border-b border-gray-200 px-4 py-4 sticky top-0 z-20">
                <div className="max-w-3xl mx-auto flex items-center gap-3">
                    <button onClick={() => navigate('/find-jobs')} className="p-2 rounded-xl hover:bg-gray-100 transition-colors">
                        <ArrowLeft className="w-5 h-5 text-gray-600" />
                    </button>
                    <span className="font-bold text-gray-900">My Profile</span>
                    <div className="flex-1" />
                    <button onClick={() => { logout(); navigate('/'); }} className="text-sm text-red-500 hover:text-red-600 font-medium">Logout</button>
                </div>
            </div>

            <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
                {/* Avatar + name */}
                <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                    <h2 className="text-sm font-semibold text-gray-700 mb-5">Profile Details</h2>

                    {/* Avatar */}
                    <div className="flex items-center gap-6 mb-6">
                        <div className="relative group shrink-0">
                            <div className="w-20 h-20 rounded-full bg-linear-to-br from-blue-100 to-purple-100 flex items-center justify-center overflow-hidden border-2 border-white shadow-md">
                                {avatarPreview
                                    ? <img src={avatarPreview} alt="avatar" className="w-full h-full object-cover" />
                                    : <span className="text-blue-700 font-bold text-2xl">{user?.name?.charAt(0)}</span>}
                            </div>
                            <label htmlFor="avatar-upload" className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                                <Camera className="w-5 h-5 text-white" />
                            </label>
                        </div>
                        <div>
                            <input type="file" id="avatar-upload" accept=".jpg,.jpeg,.png" onChange={handleAvatarChange} className="hidden" />
                            <label htmlFor="avatar-upload" className="cursor-pointer flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">
                                <Upload className="w-4 h-4" /> Change Photo
                            </label>
                            <p className="text-xs text-gray-400 mt-1.5">JPG, PNG — max 2MB</p>
                            {avatarFile && (
                                <button onClick={handleAvatarUpload} disabled={uploadingAvatar}
                                    className="mt-2 flex items-center gap-2 px-4 py-2 rounded-xl bg-linear-to-r from-blue-600 to-purple-600 text-white text-xs font-semibold disabled:opacity-50">
                                    {uploadingAvatar ? <Loader className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle className="w-3.5 h-3.5" />}
                                    {uploadingAvatar ? 'Uploading...' : 'Save Photo'}
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Name */}
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                            <input value={form.name} onChange={e => setForm({ name: e.target.value })}
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                            <input value={user?.email || ''} disabled
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-400 cursor-not-allowed" />
                        </div>
                        <button onClick={handleSaveName} disabled={saving}
                            className="flex items-center gap-2 bg-linear-to-r from-blue-600 to-purple-600 text-white px-5 py-2.5 rounded-xl font-semibold text-sm disabled:opacity-50 hover:from-blue-700 hover:to-purple-700 transition-all">
                            {saving ? <><Loader className="w-4 h-4 animate-spin" />Saving...</> : <><Save className="w-4 h-4" />Save Changes</>}
                        </button>
                    </div>
                </motion.div>

                {/* Resume */}
                <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                    className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                    <h2 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
                        <FileText className="w-4 h-4 text-blue-600" /> Resume
                    </h2>

                    {user?.resume && (
                        <a href={`http://localhost:5000${user.resume}`} target="_blank" rel="noopener noreferrer"
                            className="flex items-center gap-2 text-blue-600 hover:text-blue-700 text-sm font-medium mb-3">
                            <FileText className="w-4 h-4" /> View Current Resume
                        </a>
                    )}

                    <label className="block border-2 border-dashed border-gray-200 rounded-xl p-5 text-center cursor-pointer hover:border-blue-400 transition-colors">
                        <input type="file" accept=".pdf" className="hidden" onChange={e => setResumeFile(e.target.files[0])} />
                        <Upload className="w-6 h-6 text-gray-400 mx-auto mb-2" />
                        {resumeFile
                            ? <p className="text-sm font-medium text-blue-600">{resumeFile.name}</p>
                            : <p className="text-sm text-gray-500">{user?.resume ? 'Upload a new resume (PDF)' : 'Upload your resume (PDF)'}</p>}
                        <p className="text-xs text-gray-400 mt-1">Max 5MB</p>
                    </label>

                    {resumeFile && (
                        <button onClick={handleResumeUpload} disabled={uploadingResume}
                            className="mt-3 w-full flex items-center justify-center gap-2 bg-linear-to-r from-blue-600 to-purple-600 text-white py-3 rounded-xl font-semibold text-sm disabled:opacity-50">
                            {uploadingResume ? <><Loader className="w-4 h-4 animate-spin" />Uploading...</> : <><Upload className="w-4 h-4" />Upload Resume</>}
                        </button>
                    )}
                </motion.div>

                {/* My Applications */}
                <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                    className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                    <h2 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
                        <Clock className="w-4 h-4 text-purple-600" /> My Applications ({applications.length})
                    </h2>

                    {loadingApps && <div className="flex justify-center py-8"><Loader className="w-5 h-5 text-blue-600 animate-spin" /></div>}

                    {!loadingApps && applications.length === 0 && (
                        <div className="text-center py-8">
                            <p className="text-gray-500 text-sm">No applications yet.</p>
                            <button onClick={() => navigate('/find-jobs')} className="mt-2 text-blue-600 text-sm font-medium">Browse Jobs</button>
                        </div>
                    )}

                    {!loadingApps && applications.length > 0 && (
                        <div className="space-y-3">
                            {applications.map(app => (
                                <div key={app._id} onClick={() => navigate(`/job/${app.job._id}`)}
                                    className="flex items-center justify-between p-4 rounded-xl border border-gray-100 hover:bg-gray-50 transition-colors cursor-pointer gap-3">
                                    <div className="min-w-0">
                                        <p className="font-semibold text-gray-900 text-sm truncate">{app.job?.title}</p>
                                        <p className="text-xs text-gray-500 mt-0.5">{app.job?.company?.companyName}</p>
                                        <p className="text-xs text-gray-400 mt-0.5">
                                            {new Date(app.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                        </p>
                                    </div>
                                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full shrink-0 ${STATUS_STYLES[app.status] ?? 'bg-gray-100 text-gray-600'}`}>
                                        {app.status}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </motion.div>
            </div>
        </div>
    );
};

export default UserProfile;