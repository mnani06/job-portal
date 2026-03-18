import { useState } from 'react';
import { motion } from 'framer-motion';
import { Building2, Upload, Save, Loader, CheckCircle, AlertCircle, Camera } from 'lucide-react';
import EmployerDashboard from './EmployerDashboard';
import axiosInstance from '../../utils/axiosInstance';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const EmployerProfilePage = () => {
    const { user, updateUser } = useAuth();

    const [form, setForm] = useState({
        name: user?.name || '',
        companyName: user?.companyName || '',
        companyDescription: user?.companyDescription || '',
    });
    const [logoFile, setLogoFile] = useState(null);
    const [logoPreview, setLogoPreview] = useState(user?.companyLogo ? `http://localhost:5000${user.companyLogo}` : null);
    const [saving, setSaving] = useState(false);
    const [uploadingLogo, setUploadingLogo] = useState(false);
    const [errors, setErrors] = useState({});

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
        if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
    };

    const handleLogoChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        if (!['image/jpeg', 'image/png', 'image/jpg'].includes(file.type)) {
            toast.error('Please upload a JPG or PNG image');
            return;
        }
        if (file.size > 2 * 1024 * 1024) {
            toast.error('Image must be less than 2MB');
            return;
        }
        setLogoFile(file);
        const reader = new FileReader();
        reader.onload = (e) => setLogoPreview(e.target.result);
        reader.readAsDataURL(file);
    };

    const handleLogoUpload = async () => {
        if (!logoFile) return;
        setUploadingLogo(true);
        try {
            const data = new FormData();
            data.append('companyLogo', logoFile);
            const { data: res } = await axiosInstance.put('/users/company-logo', data, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            updateUser(res.user);
            setLogoFile(null);
            toast.success('Company logo updated!');
        } catch {
            toast.error('Failed to upload logo');
        } finally {
            setUploadingLogo(false);
        }
    };

    const validate = () => {
        const e = {};
        if (!form.name.trim()) e.name = 'Name is required';
        if (!form.companyName.trim()) e.companyName = 'Company name is required';
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const handleSave = async () => {
        if (!validate()) return;
        setSaving(true);
        try {
            const { data } = await axiosInstance.put('/users/profile', form);
            updateUser(data.user);
            toast.success('Profile updated!');
        } catch {
            toast.error('Failed to update profile');
        } finally {
            setSaving(false);
        }
    };

    const inputClass = (name) =>
        `w-full px-4 py-3 rounded-xl border ${errors[name] ? 'border-red-400' : 'border-gray-200'} focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-colors bg-white`;

    return (
        <EmployerDashboard>
            <div className="max-w-2xl mx-auto">
                <div className="mb-8">
                    <h1 className="text-2xl font-bold text-gray-900">Company Profile</h1>
                    <p className="text-sm text-gray-500 mt-1">Keep your profile up to date to attract better candidates.</p>
                </div>

                {/* Logo card */}
                <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6">
                    <h2 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-blue-600" /> Company Logo
                    </h2>
                    <div className="flex items-center gap-6">
                        <div className="w-24 h-24 rounded-2xl bg-gray-100 border-2 border-dashed border-gray-200 flex items-center justify-center overflow-hidden shrink-0 relative group">
                            {logoPreview
                                ? <img src={logoPreview} alt="logo" className="w-full h-full object-cover" />
                                : <Building2 className="w-10 h-10 text-gray-300" />
                            }
                            <label htmlFor="logo-upload" className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer rounded-2xl">
                                <Camera className="w-6 h-6 text-white" />
                            </label>
                        </div>
                        <div>
                            <input type="file" id="logo-upload" accept=".jpg,.jpeg,.png" onChange={handleLogoChange} className="hidden" />
                            <label htmlFor="logo-upload"
                                className="cursor-pointer flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">
                                <Upload className="w-4 h-4" /> Choose Logo
                            </label>
                            <p className="text-xs text-gray-400 mt-1.5">JPG, PNG — max 2MB</p>
                            {logoFile && (
                                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                                    onClick={handleLogoUpload} disabled={uploadingLogo}
                                    className="mt-2 flex items-center gap-2 px-4 py-2 rounded-xl bg-linear-to-r from-blue-600 to-purple-600 text-white text-xs font-semibold disabled:opacity-50">
                                    {uploadingLogo ? <Loader className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle className="w-3.5 h-3.5" />}
                                    {uploadingLogo ? 'Uploading...' : 'Save Logo'}
                                </motion.button>
                            )}
                        </div>
                    </div>
                </motion.div>

                {/* Profile details */}
                <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                    className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-5">
                    <h2 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-purple-600" /> Profile Details
                    </h2>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Your Name</label>
                        <input name="name" value={form.name} onChange={handleChange}
                            placeholder="Your full name" className={inputClass('name')} />
                        {errors.name && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.name}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Company Name</label>
                        <input name="companyName" value={form.companyName} onChange={handleChange}
                            placeholder="Your company name" className={inputClass('companyName')} />
                        {errors.companyName && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.companyName}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">About the Company</label>
                        <textarea name="companyDescription" value={form.companyDescription} onChange={handleChange}
                            placeholder="Tell candidates what your company does, your culture, values..."
                            rows={5} className={`${inputClass('companyDescription')} resize-none`} />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                        <input value={user?.email || ''} disabled
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-400 cursor-not-allowed" />
                        <p className="text-xs text-gray-400 mt-1">Email cannot be changed</p>
                    </div>

                    <motion.button whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}
                        onClick={handleSave} disabled={saving}
                        className="w-full flex items-center justify-center gap-2 bg-linear-to-r from-blue-600 to-purple-600 text-white py-3 rounded-xl font-semibold text-sm hover:from-blue-700 hover:to-purple-700 transition-all disabled:opacity-50">
                        {saving ? <><Loader className="w-4 h-4 animate-spin" />Saving...</> : <><Save className="w-4 h-4" />Save Changes</>}
                    </motion.button>
                </motion.div>
            </div>
        </EmployerDashboard>
    );
};

export default EmployerProfilePage;