import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Briefcase, MapPin, DollarSign, FileText, Tag, Loader, CheckCircle, AlertCircle } from 'lucide-react';
import EmployerDashboard from './EmployerDashboard';
import axiosInstance from '../../utils/axiosInstance';
import { CATEGORIES, JOB_TYPES } from '../../utils/data';

const INITIAL_FORM = {
    title: '', description: '', requirements: '',
    location: '', category: '', type: '',
    salaryMin: '', salaryMax: '',
};

const JobPostingForm = () => {
    const navigate = useNavigate();
    const [form, setForm] = useState(INITIAL_FORM);
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
        if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
    };

    const validate = () => {
        const e = {};
        if (!form.title.trim()) e.title = 'Job title is required';
        if (!form.description.trim()) e.description = 'Description is required';
        if (!form.requirements.trim()) e.requirements = 'Requirements are required';
        if (!form.type) e.type = 'Job type is required';
        if (form.salaryMin && form.salaryMax && Number(form.salaryMin) > Number(form.salaryMax))
            e.salaryMin = 'Min salary cannot exceed max salary';
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validate()) return;
        setLoading(true);
        try {
            await axiosInstance.post('/jobs', {
                ...form,
                salaryMin: form.salaryMin ? Number(form.salaryMin) : undefined,
                salaryMax: form.salaryMax ? Number(form.salaryMax) : undefined,
            });
            setSuccess(true);
            setTimeout(() => navigate('/manage-jobs'), 1500);
        } catch (err) {
            setErrors({ submit: err.response?.data?.message || 'Failed to post job. Please try again.' });
            setLoading(false);
        }
    };

    if (success) {
        return (
            <EmployerDashboard>
                <div className="flex flex-col items-center justify-center h-96">
                    <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center">
                        <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">Job Posted!</h2>
                        <p className="text-gray-500">Redirecting to Manage Jobs...</p>
                    </motion.div>
                </div>
            </EmployerDashboard>
        );
    }

    const Field = ({ label, name, required, children }) => (
        <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
                {label} {required && <span className="text-red-500">*</span>}
            </label>
            {children}
            {errors[name] && (
                <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {errors[name]}
                </p>
            )}
        </div>
    );

    const inputClass = (name) =>
        `w-full px-4 py-3 rounded-xl border ${errors[name] ? 'border-red-400' : 'border-gray-200'} focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-sm transition-colors`;

    return (
        <EmployerDashboard>
            <div className="max-w-3xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-2xl font-bold text-gray-900">Post a New Job</h1>
                    <p className="text-gray-500 text-sm mt-1">Fill in the details below to attract the right candidates.</p>
                </div>

                <motion.form
                    initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
                    onSubmit={handleSubmit}
                    className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 space-y-6"
                >
                    {/* Title */}
                    <Field label="Job Title" name="title" required>
                        <div className="relative">
                            <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                            <input name="title" value={form.title} onChange={handleChange} placeholder="e.g. Senior Frontend Engineer"
                                className={`${inputClass('title')} pl-10`} />
                        </div>
                    </Field>

                    {/* Type + Category */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Field label="Job Type" name="type" required>
                            <select name="type" value={form.type} onChange={handleChange} className={inputClass('type')}>
                                <option value="">Select type</option>
                                {JOB_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                            </select>
                        </Field>
                        <Field label="Category" name="category">
                            <div className="relative">
                                <Tag className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                                <select name="category" value={form.category} onChange={handleChange} className={`${inputClass('category')} pl-10`}>
                                    <option value="">Select category</option>
                                    {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                                </select>
                            </div>
                        </Field>
                    </div>

                    {/* Location */}
                    <Field label="Location" name="location">
                        <div className="relative">
                            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                            <input name="location" value={form.location} onChange={handleChange} placeholder="e.g. Bangalore, India or Remote"
                                className={`${inputClass('location')} pl-10`} />
                        </div>
                    </Field>

                    {/* Salary range */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Field label="Min Salary (₹/yr)" name="salaryMin">
                            <div className="relative">
                                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                                <input type="number" name="salaryMin" value={form.salaryMin} onChange={handleChange}
                                    placeholder="e.g. 500000" min={0} className={`${inputClass('salaryMin')} pl-10`} />
                            </div>
                        </Field>
                        <Field label="Max Salary (₹/yr)" name="salaryMax">
                            <div className="relative">
                                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                                <input type="number" name="salaryMax" value={form.salaryMax} onChange={handleChange}
                                    placeholder="e.g. 1200000" min={0} className={`${inputClass('salaryMax')} pl-10`} />
                            </div>
                        </Field>
                    </div>

                    {/* Description */}
                    <Field label="Job Description" name="description" required>
                        <div className="relative">
                            <FileText className="absolute left-3 top-3.5 text-gray-400 w-4 h-4" />
                            <textarea name="description" value={form.description} onChange={handleChange}
                                placeholder="Describe the role, responsibilities, and what a typical day looks like..."
                                rows={5} className={`${inputClass('description')} pl-10 resize-none`} />
                        </div>
                    </Field>

                    {/* Requirements */}
                    <Field label="Requirements" name="requirements" required>
                        <textarea name="requirements" value={form.requirements} onChange={handleChange}
                            placeholder="List required skills, qualifications, years of experience..."
                            rows={5} className={`${inputClass('requirements')} resize-none`} />
                    </Field>

                    {/* Submit error */}
                    {errors.submit && (
                        <div className="bg-red-50 border border-red-200 rounded-xl p-3 flex items-center gap-2">
                            <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                            <p className="text-red-700 text-sm">{errors.submit}</p>
                        </div>
                    )}

                    {/* Actions */}
                    <div className="flex items-center gap-3 pt-2">
                        <button type="button" onClick={() => navigate('/manage-jobs')}
                            className="px-6 py-3 rounded-xl border border-gray-200 text-gray-600 text-sm font-medium hover:bg-gray-50 transition-colors">
                            Cancel
                        </button>
                        <motion.button type="submit" disabled={loading} whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}
                            className="flex-1 flex items-center justify-center gap-2 bg-linear-to-r from-blue-600 to-purple-600 text-white py-3 rounded-xl font-semibold text-sm hover:from-blue-700 hover:to-purple-700 transition-all disabled:opacity-50">
                            {loading ? <><Loader className="w-4 h-4 animate-spin" /><span>Posting...</span></> : <span>Post Job</span>}
                        </motion.button>
                    </div>
                </motion.form>
            </div>
        </EmployerDashboard>
    );
};

export default JobPostingForm;