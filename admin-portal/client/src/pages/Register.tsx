import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AlertCircle } from 'lucide-react';
import {
    validateFullName,
    validateEmail,
    validatePassword,
    validateConfirmPassword,
    validatePhone,
    validateCompanyName,
    validateGST
} from '../utils/validation';

export const Register = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        phone: '',
        companyName: '',
        gstNumber: ''
    });
    const [error, setError] = useState('');
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
    const [loading, setLoading] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    const navigate = useNavigate();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
        // Clear field error on change
        if (fieldErrors[name]) {
            setFieldErrors({ ...fieldErrors, [name]: '' });
        }
    };

    const validateForm = (): boolean => {
        const errors: Record<string, string> = {};

        const nameError = validateFullName(formData.name);
        if (nameError) errors.name = nameError;

        const emailError = validateEmail(formData.email);
        if (emailError) errors.email = emailError;

        const passwordError = validatePassword(formData.password);
        if (passwordError) errors.password = passwordError;

        const confirmPasswordError = validateConfirmPassword(formData.password, formData.confirmPassword);
        if (confirmPasswordError) errors.confirmPassword = confirmPasswordError;

        const phoneError = validatePhone(formData.phone);
        if (phoneError) errors.phone = phoneError;

        const companyError = validateCompanyName(formData.companyName);
        if (companyError) errors.companyName = companyError;

        const gstError = validateGST(formData.gstNumber);
        if (gstError) errors.gstNumber = gstError;

        setFieldErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleFieldBlur = (fieldName: string) => {
        let error = '';

        switch (fieldName) {
            case 'name':
                error = validateFullName(formData.name) || '';
                break;
            case 'email':
                error = validateEmail(formData.email) || '';
                break;
            case 'password':
                error = validatePassword(formData.password) || '';
                break;
            case 'confirmPassword':
                error = validateConfirmPassword(formData.password, formData.confirmPassword) || '';
                break;
            case 'phone':
                error = validatePhone(formData.phone) || '';
                break;
            case 'companyName':
                error = validateCompanyName(formData.companyName) || '';
                break;
            case 'gstNumber':
                error = validateGST(formData.gstNumber) || '';
                break;
        }

        if (error) {
            setFieldErrors({ ...fieldErrors, [fieldName]: error });
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccessMessage('');

        if (!validateForm()) {
            return;
        }

        setLoading(true);
        try {
            const { confirmPassword, ...submitData } = formData;
            await axios.post('http://localhost:5000/api/auth/register', submitData);

            setSuccessMessage('Account created successfully! Redirecting to login...');

            // Redirect to login page after 2 seconds
            setTimeout(() => {
                navigate('/login');
            }, 2000);
        } catch (err: any) {
            console.error(err);
            setError(err.response?.data?.message || 'Registration failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8"
            style={{
                background: 'linear-gradient(135deg, #0066cc 0%, #0052a3 25%, #6366f1 50%, #a855f7 75%, #ec4899 100%)',
                position: 'relative',
                overflow: 'hidden'
            }}
        >
            {/* Animated gradient overlay */}
            <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: 'radial-gradient(circle at 20% 50%, rgba(99, 102, 241, 0.3) 0%, transparent 50%), radial-gradient(circle at 80% 50%, rgba(236, 72, 153, 0.3) 0%, transparent 50%)',
                animation: 'pulse 8s ease-in-out infinite'
            }} />

            {/* Logo watermark */}
            <div style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%) scale(3)',
                opacity: 0.3,
                width: '300px',
                height: '300px',
                backgroundImage: 'url(/photos/background.png)',
                backgroundSize: 'contain',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat',
                imageRendering: 'crisp-edges',
                pointerEvents: 'none'
            }} />

            <div className="max-w-md w-full space-y-8 bg-white/85 backdrop-blur-md p-10 rounded-xl shadow-2xl" style={{ position: 'relative', zIndex: 1 }}>
                <div>
                    <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">Create Account</h2>
                    <p className="mt-2 text-center text-sm text-gray-600">
                        Already have an account? <Link to="/login" className="font-medium text-primary-600 hover:text-primary-500">Sign in</Link>
                    </p>
                </div>
                <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
                    {error && (
                        <div className="text-red-500 text-sm bg-red-50 p-3 rounded flex items-start gap-2">
                            <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
                            <span>{error}</span>
                        </div>
                    )}

                    {successMessage && (
                        <div className="text-green-600 text-sm bg-green-50 p-3 rounded flex items-start gap-2">
                            <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
                            <span>{successMessage}</span>
                        </div>
                    )}

                    <div className="grid grid-cols-1 gap-4">
                        {/* Full Name */}
                        <div>
                            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                                Full Name *
                            </label>
                            <input
                                id="name"
                                name="name"
                                type="text"
                                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm ${fieldErrors.name ? 'border-red-500' : 'border-gray-300'
                                    }`}
                                placeholder="John Doe"
                                value={formData.name}
                                onChange={handleChange}
                                onBlur={() => handleFieldBlur('name')}
                            />
                            {fieldErrors.name && (
                                <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                                    <AlertCircle className="h-3 w-3" />
                                    {fieldErrors.name}
                                </p>
                            )}
                        </div>

                        {/* Email */}
                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                                Email Address *
                            </label>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm ${fieldErrors.email ? 'border-red-500' : 'border-gray-300'
                                    }`}
                                placeholder="you@example.com"
                                value={formData.email}
                                onChange={handleChange}
                                onBlur={() => handleFieldBlur('email')}
                            />
                            {fieldErrors.email && (
                                <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                                    <AlertCircle className="h-3 w-3" />
                                    {fieldErrors.email}
                                </p>
                            )}
                        </div>

                        {/* Password */}
                        <div>
                            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                                Password *
                            </label>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm ${fieldErrors.password ? 'border-red-500' : 'border-gray-300'
                                    }`}
                                placeholder="Enter secure password"
                                value={formData.password}
                                onChange={handleChange}
                                onBlur={() => handleFieldBlur('password')}
                            />
                            {fieldErrors.password && (
                                <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                                    <AlertCircle className="h-3 w-3" />
                                    {fieldErrors.password}
                                </p>
                            )}
                            <p className="text-gray-500 text-xs mt-1">
                                Min 8 chars, uppercase, lowercase, number & special character (!@#$%^&*)
                            </p>
                        </div>

                        {/* Confirm Password */}
                        <div>
                            <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">
                                Confirm Password *
                            </label>
                            <input
                                id="confirmPassword"
                                name="confirmPassword"
                                type="password"
                                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm ${fieldErrors.confirmPassword ? 'border-red-500' : 'border-gray-300'
                                    }`}
                                placeholder="Re-enter password"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                onBlur={() => handleFieldBlur('confirmPassword')}
                            />
                            {fieldErrors.confirmPassword && (
                                <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                                    <AlertCircle className="h-3 w-3" />
                                    {fieldErrors.confirmPassword}
                                </p>
                            )}
                        </div>

                        {/* Phone */}
                        <div>
                            <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                                Phone Number *
                            </label>
                            <input
                                id="phone"
                                name="phone"
                                type="text"
                                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm ${fieldErrors.phone ? 'border-red-500' : 'border-gray-300'
                                    }`}
                                placeholder="+91 98765 43210 or 9876543210"
                                value={formData.phone}
                                onChange={handleChange}
                                onBlur={() => handleFieldBlur('phone')}
                            />
                            {fieldErrors.phone && (
                                <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                                    <AlertCircle className="h-3 w-3" />
                                    {fieldErrors.phone}
                                </p>
                            )}
                        </div>

                        {/* Company Name */}
                        <div>
                            <label htmlFor="companyName" className="block text-sm font-medium text-gray-700 mb-1">
                                Company Name *
                            </label>
                            <input
                                id="companyName"
                                name="companyName"
                                type="text"
                                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm ${fieldErrors.companyName ? 'border-red-500' : 'border-gray-300'
                                    }`}
                                placeholder="Your Company Ltd"
                                value={formData.companyName}
                                onChange={handleChange}
                                onBlur={() => handleFieldBlur('companyName')}
                            />
                            {fieldErrors.companyName && (
                                <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                                    <AlertCircle className="h-3 w-3" />
                                    {fieldErrors.companyName}
                                </p>
                            )}
                        </div>

                        {/* GST Number */}
                        <div>
                            <label htmlFor="gstNumber" className="block text-sm font-medium text-gray-700 mb-1">
                                GST Number (Optional)
                            </label>
                            <input
                                id="gstNumber"
                                name="gstNumber"
                                type="text"
                                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm ${fieldErrors.gstNumber ? 'border-red-500' : 'border-gray-300'
                                    }`}
                                placeholder="22ABCDE1234F1Z5"
                                value={formData.gstNumber}
                                onChange={handleChange}
                                onBlur={() => handleFieldBlur('gstNumber')}
                            />
                            {fieldErrors.gstNumber && (
                                <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                                    <AlertCircle className="h-3 w-3" />
                                    {fieldErrors.gstNumber}
                                </p>
                            )}
                            <p className="text-gray-500 text-xs mt-1">
                                15-character GST format (e.g., 22ABCDE1234F1Z5)
                            </p>
                        </div>
                    </div>

                    <div>
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? 'Creating Account...' : 'Register & Request Quote'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};
