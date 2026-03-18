// Email validation
export const validateEmail = (email: string): string | null => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !email.trim()) {
        return 'Email is required';
    }
    if (!emailRegex.test(email)) {
        return 'Please enter a valid email address';
    }
    return null;
};

// Password validation
export const validatePassword = (password: string, minLength: number = 8): string | null => {
    if (!password) {
        return 'Password is required';
    }
    if (password.length < minLength) {
        return `Password must be at least ${minLength} characters long`;
    }
    if (!/[A-Z]/.test(password)) {
        return 'Password must contain at least one uppercase letter';
    }
    if (!/[a-z]/.test(password)) {
        return 'Password must contain at least one lowercase letter';
    }
    if (!/[0-9]/.test(password)) {
        return 'Password must contain at least one number';
    }
    if (!/[!@#$%^&*]/.test(password)) {
        return 'Password must contain at least one special character (!@#$%^&*)';
    }
    return null;
};

// Full name validation
export const validateFullName = (name: string): string | null => {
    if (!name || !name.trim()) {
        return 'Full name is required';
    }
    if (name.trim().length < 2) {
        return 'Name must be at least 2 characters long';
    }
    if (!/^[a-zA-Z\s]+$/.test(name)) {
        return 'Name should only contain letters and spaces';
    }
    return null;
};

// Phone validation
export const validatePhone = (phone: string): string | null => {
    if (!phone || !phone.trim()) {
        return 'Phone number is required';
    }
    // Indian phone number format: +91 followed by 10 digits or 10 digits directly
    const phoneRegex = /^(\+91)?[6-9]\d{9}$/;
    if (!phoneRegex.test(phone.replace(/\s+/g, ''))) {
        return 'Please enter a valid phone number (10 digits starting with 6-9)';
    }
    return null;
};

// Company name validation
export const validateCompanyName = (companyName: string): string | null => {
    if (!companyName || !companyName.trim()) {
        return 'Company name is required';
    }
    if (companyName.trim().length < 2) {
        return 'Company name must be at least 2 characters long';
    }
    if (companyName.trim().length > 100) {
        return 'Company name must not exceed 100 characters';
    }
    return null;
};

// GST number validation (Indian GST format)
export const validateGST = (gstNumber: string): string | null => {
    if (!gstNumber || !gstNumber.trim()) {
        return null; // Optional field
    }
    // GST format: 15 character alphanumeric
    const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
    if (!gstRegex.test(gstNumber.trim())) {
        return 'Please enter a valid GST number (15 character format)';
    }
    return null;
};

// Confirm password validation
export const validateConfirmPassword = (password: string, confirmPassword: string): string | null => {
    if (!confirmPassword) {
        return 'Please confirm your password';
    }
    if (password !== confirmPassword) {
        return 'Passwords do not match';
    }
    return null;
};

// General form validation wrapper
export const validateLoginForm = (email: string, password: string): Record<string, string> => {
    const errors: Record<string, string> = {};
    
    const emailError = validateEmail(email);
    if (emailError) errors.email = emailError;
    
    const passwordError = validatePassword(password);
    if (passwordError) errors.password = passwordError;
    
    return errors;
};

export const validateRegisterForm = (formData: {
    name: string;
    email: string;
    password: string;
    phone: string;
    companyName: string;
    gstNumber?: string;
}): Record<string, string> => {
    const errors: Record<string, string> = {};
    
    const nameError = validateFullName(formData.name);
    if (nameError) errors.name = nameError;
    
    const emailError = validateEmail(formData.email);
    if (emailError) errors.email = emailError;
    
    const passwordError = validatePassword(formData.password);
    if (passwordError) errors.password = passwordError;
    
    const phoneError = validatePhone(formData.phone);
    if (phoneError) errors.phone = phoneError;
    
    const companyError = validateCompanyName(formData.companyName);
    if (companyError) errors.companyName = companyError;
    
    const gstError = validateGST(formData.gstNumber || '');
    if (gstError) errors.gstNumber = gstError;
    
    return errors;
};
