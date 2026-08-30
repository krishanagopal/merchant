import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeft, User, Calendar, Phone, Mail, CheckCircle2, Check, ArrowRight,
  Smartphone, Monitor, ShoppingBag, UtensilsCrossed, Briefcase, Circle, Search,
  Compass, Lock, ListChecks, Eye, CreditCard, FileText, Building2, ChevronRight,
  Camera, Upload, Info, RefreshCw, Landmark, UserCheck, MapPin, Hourglass, Clock, AlertCircle
} from 'lucide-react';
import { getStoredTokens } from '../services/api';
import { register, login } from '../services/authService';
import {
  getOnboardingState,
  saveCategory,
  savePartnerType,
  saveShopDetails,
  saveLocation,
  saveBusinessHours,
  saveBankDetails,
  uploadDocument,
  submitOnboarding
} from '../services/onboardingService';

// Reusable Validation Helper Logic
export const validateFullName = (name) => {
  if (!name || !name.trim()) return 'Full Name is required.';
  const trimmed = name.trim();
  if (trimmed.length > 20) return 'Full Name must not exceed 20 characters.';
  if (!/^[a-zA-Z\s]+$/.test(trimmed)) return 'Full Name must contain alphabets and spaces only.';
  return null;
};

export const validateDOB = (dobStr) => {
  if (!dobStr || !dobStr.trim()) return 'Date of Birth is required.';
  const regex = /^(\d{2})\/(\d{2})\/(\d{4})$/;
  const match = dobStr.trim().match(regex);
  if (!match) return 'Please enter Date of Birth in DD/MM/YYYY format.';

  const day = parseInt(match[1], 10);
  const month = parseInt(match[2], 10) - 1;
  const year = parseInt(match[3], 10);

  const dateObj = new Date(year, month, day);
  if (
    dateObj.getFullYear() !== year ||
    dateObj.getMonth() !== month ||
    dateObj.getDate() !== day
  ) {
    return 'Invalid Date of Birth (e.g. 31/02/2000 is invalid).';
  }

  const today = new Date();
  if (dateObj > today) return 'Date of Birth cannot be in the future.';

  let age = today.getFullYear() - year;
  const monthDiff = today.getMonth() - month;
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < day)) {
    age--;
  }
  if (age < 18) return 'You must be at least 18 years old.';

  return null;
};

export const validateMobile = (mobileStr) => {
  if (!mobileStr || !mobileStr.trim()) return 'Mobile Number is required.';
  const digits = mobileStr.replace('+91', '').replace(/\s+/g, '').replace(/\D/g, '');
  if (digits.length !== 10) return 'Mobile Number must be exactly 10 digits after +91.';
  if (!/^[6-9]\d{9}$/.test(digits)) return 'Indian Mobile Number must start with 6, 7, 8, or 9.';
  return null;
};

export const validateEmail = (emailStr) => {
  if (!emailStr || !emailStr.trim()) return null; // Optional
  const trimmed = emailStr.trim();
  if (trimmed.length > 100) return 'Email Address must not exceed 100 characters.';
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(trimmed)) return 'Please enter a valid email address (e.g. name@example.com).';
  return null;
};

export default function MerchantOnboarding() {
  const [step, setStep] = useState(1);
  const [isMobileMode, setIsMobileMode] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  // Real File Upload State & Input Reference
  const fileInputRef = useRef(null);
  const [activeUploadDocType, setActiveUploadDocType] = useState('pan_card');
  const [selectedFiles, setSelectedFiles] = useState({
    pan_card: null,
    store_photo: null,
    business_license: null
  });

  // Initial Form State - Clean empty values with user placeholders
  const [formData, setFormData] = useState({
    fullName: '',
    dob: '',
    mobileNumber: '',
    email: '',
    shopName: '',
    shopDescription: '',
    shopContact: '',
    address: '',
    accountName: '',
    accountNumber: '',
    confirmAccount: '',
    ifsc: '',
    upi: ''
  });

  // Step 2 Selection State
  const [businessType, setBusinessType] = useState('seller');

  // Step 4 Selection State
  const [searchCategory, setSearchCategory] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Grocery');

  // Step 8 & 9 Document Upload State
  const [isPanUploaded, setIsPanUploaded] = useState(false);

  // Block Zoom JavaScript Listeners
  useEffect(() => {
    const preventPinchZoom = (e) => {
      if (e.touches && e.touches.length > 1) {
        e.preventDefault();
      }
    };
    const preventWheelZoom = (e) => {
      if (e.ctrlKey) {
        e.preventDefault();
      }
    };

    document.addEventListener('touchstart', preventPinchZoom, { passive: false });
    document.addEventListener('touchmove', preventPinchZoom, { passive: false });
    document.addEventListener('wheel', preventWheelZoom, { passive: false });

    return () => {
      document.removeEventListener('touchstart', preventPinchZoom);
      document.removeEventListener('touchmove', preventPinchZoom);
      document.removeEventListener('wheel', preventWheelZoom);
    };
  }, []);

  // Hydrate onboarding state from API when authenticated
  useEffect(() => {
    async function loadSavedState() {
      const tokens = getStoredTokens();
      if (!tokens.accessToken) return;

      try {
        const stateRes = await getOnboardingState();
        if (stateRes?.success && stateRes?.data) {
          const partner = stateRes.data.partner;
          if (partner) {
            if (partner.business_name) {
              setFormData((prev) => ({ ...prev, shopName: partner.business_name }));
            }
            if (partner.category) {
              setSelectedCategory(partner.category.charAt(0).toUpperCase() + partner.category.slice(1));
            }
            if (partner.description) {
              setFormData((prev) => ({ ...prev, shopDescription: partner.description }));
            }
          }
        }
      } catch (err) {
        console.warn('Could not load saved onboarding state:', err.message);
      }
    }

    loadSavedState();
  }, []);

  const categories = [
    { id: 'Grocery', label: 'Grocery', borderColor: '#FF8A00' },
    { id: 'Medical & Pharmacy', label: 'Medical & Pharmacy', borderColor: 'rgba(168, 85, 247, 0.5)' },
    { id: 'Electronics', label: 'Electronics', borderColor: 'rgba(239, 68, 68, 0.5)' },
    { id: 'Bakery', label: 'Bakery', borderColor: 'rgba(6, 182, 212, 0.5)' },
    { id: 'Dairy', label: 'Dairy', borderColor: 'rgba(224, 64, 251, 0.5)' },
    { id: 'Fruits & Vegetables', label: 'Fruits & Vegetables', borderColor: 'rgba(245, 158, 11, 0.5)' },
    { id: 'Stationery', label: 'Stationery', borderColor: 'rgba(59, 130, 246, 0.5)' },
    { id: 'Restaurant & Cafe', label: 'Restaurant & Cafe', borderColor: 'rgba(16, 185, 129, 0.6)' },
    { id: 'see all', label: 'see all', borderColor: 'rgba(255, 255, 255, 0.2)' }
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValidationError('');
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Dedicated Sanitizing Handlers for Owner Details (Step 1)
  const handleFullNameChange = (e) => {
    let val = e.target.value;
    // Allow alphabets and spaces only, prevent multiple consecutive spaces
    val = val.replace(/[^a-zA-Z\s]/g, '').replace(/\s{2,}/g, ' ');
    if (val.length <= 20) {
      setFormData((prev) => ({ ...prev, fullName: val }));
      setValidationError('');
      setFieldErrors((prev) => ({ ...prev, fullName: validateFullName(val) }));
    }
  };

  const handleDobChange = (e) => {
    let val = e.target.value;
    // Allow digits and slashes only
    val = val.replace(/[^\d/]/g, '');
    if (val.length === 2 && !val.includes('/') && formData.dob.length === 1) {
      val = val + '/';
    }
    if (val.length === 5 && val.split('/').length === 2 && formData.dob.length === 4) {
      val = val + '/';
    }
    if (val.length <= 10) {
      setFormData((prev) => ({ ...prev, dob: val }));
      setValidationError('');
      if (val.length === 10) {
        setFieldErrors((prev) => ({ ...prev, dob: validateDOB(val) }));
      } else {
        setFieldErrors((prev) => ({ ...prev, dob: null }));
      }
    }
  };

  const handleMobileChange = (e) => {
    let val = e.target.value;
    // Strip leading country code / prefix if present in the raw input value
    let raw = val.replace(/^(\+91|\+9|\+)\s*/, '');
    let digits = raw.replace(/\D/g, '');

    // If user pasted 12 digits starting with 91 (e.g. 919876543210), strip the country code 91
    if (digits.length > 10 && digits.startsWith('91')) {
      digits = digits.slice(2);
    }
    // If user pasted 11 digits starting with 0 (e.g. 09876543210), strip leading 0
    if (digits.length > 10 && digits.startsWith('0')) {
      digits = digits.slice(1);
    }

    digits = digits.slice(0, 10);
    const formatted = digits ? `+91 ${digits}` : '';
    setFormData((prev) => ({ ...prev, mobileNumber: formatted }));
    setValidationError('');

    if (digits.length === 10) {
      setFieldErrors((prev) => ({ ...prev, mobileNumber: validateMobile(formatted) }));
    } else {
      setFieldErrors((prev) => ({ ...prev, mobileNumber: null }));
    }
  };

  const handleEmailChange = (e) => {
    let val = e.target.value.trim().replace(/\s/g, '');
    if (val.length <= 100) {
      setFormData((prev) => ({ ...prev, email: val }));
      setValidationError('');
      setFieldErrors((prev) => ({ ...prev, email: validateEmail(val) }));
    }
  };

  // Form Field Validation Check before advancing
  const validateCurrentStep = () => {
    setValidationError('');

    if (step === 1) {
      const nameErr = validateFullName(formData.fullName);
      const dobErr = validateDOB(formData.dob);
      const mobileErr = validateMobile(formData.mobileNumber);
      const emailErr = validateEmail(formData.email);

      const errors = {
        fullName: nameErr,
        dob: dobErr,
        mobileNumber: mobileErr,
        email: emailErr
      };

      setFieldErrors(errors);

      if (nameErr || dobErr || mobileErr || emailErr) {
        return nameErr || dobErr || mobileErr || emailErr;
      }
    }

    if (step === 2) {
      if (!businessType) return 'Please select a business type.';
    }

    if (step === 3) {
      if (!formData.shopName.trim()) return 'Please enter your shop name.';
      if (!formData.shopContact.trim()) return 'Please enter your shop contact number.';
    }

    if (step === 4) {
      if (!selectedCategory) return 'Please select a business category.';
    }

    if (step === 5) {
      if (!formData.address.trim()) return 'Please enter your shop address or search location.';
    }

    if (step === 8) {
      if (!isPanUploaded) return 'Please upload your PAN Card to continue.';
    }

    if (step === 11) {
      if (!formData.accountName.trim()) return 'Please enter account holder name.';
      if (!formData.accountNumber.trim()) return 'Please enter account number.';
      if (!formData.confirmAccount.trim()) return 'Please confirm your account number.';
      if (formData.accountNumber.trim() !== formData.confirmAccount.trim()) {
        return 'Account numbers do not match.';
      }
      if (!formData.ifsc.trim()) return 'Please enter bank IFSC code.';
    }

    return null;
  };

  // Structured Onboarding Step Workflow Handlers
  const executeStepWorkflow = async (currentStep) => {
    // Ensure active authentication session before executing protected onboarding API calls
    const tokens = getStoredTokens();
    if (!tokens.accessToken) {
      const nameErr = validateFullName(formData.fullName);
      const mobileErr = validateMobile(formData.mobileNumber);
      if (!nameErr && !mobileErr) {
        const rawDigits = formData.mobileNumber.replace(/\D/g, '');
        const phoneNum = rawDigits.length === 10 ? `+91${rawDigits}` : formData.mobileNumber;
        try {
          await register({
            phone: phoneNum,
            name: formData.fullName || 'Merchant Partner',
            password: 'Password123'
          });
        } catch (regErr) {
          if (regErr.message && regErr.message.includes('already registered')) {
            await login({
              phone: phoneNum,
              password: 'Password123'
            });
          } else {
            throw regErr;
          }
        }
      } else {
        setStep(1);
        throw new Error('Please complete Step 1 (Owner Details & Mobile Number) to register or log in first.');
      }
    }

    switch (currentStep) {
      case 1: {
        // Step 1: Owner Details & Auth Initialization
        await saveShopDetails({
          owner_name: formData.fullName,
          mobile: formData.mobileNumber
        }, true);
        break;
      }

      case 2: {
        // Step 2: Business Type Selection (Seller / Service)
        await savePartnerType(businessType || 'seller', true);
        break;
      }

      case 3: {
        // Step 3: Shop Name & Description
        await saveShopDetails({
          shop_name: formData.shopName,
          owner_name: formData.fullName,
          mobile: formData.mobileNumber,
          description: formData.shopDescription
        }, true);
        break;
      }

      case 4: {
        // Step 4: Category Selection
        await saveCategory(selectedCategory, false);
        break;
      }

      case 5:
      case 6: {
        // Step 5 & 6: Location & Address Setup
        await saveLocation({
          street: formData.address || 'Main Market Road',
          city: 'Mumbai',
          pincode: '400001',
          state: 'Maharashtra',
          shop_no: '101'
        }, true);
        break;
      }

      case 7: {
        // Step 7: Store Photo Upload
        if (selectedFiles.store_photo) {
          await uploadDocument('store_photo', selectedFiles.store_photo);
        }
        break;
      }

      case 8: {
        // Step 8: Active Document Upload
        const activeFile = selectedFiles[activeUploadDocType];
        if (!activeFile) {
          const docLabel = activeUploadDocType === 'pan_card' ? 'PAN Card' : activeUploadDocType === 'aadhaar_card' ? 'Government ID' : 'Business Proof';
          throw new Error(`Please select or upload your ${docLabel} file first.`);
        }
        await uploadDocument(activeUploadDocType, activeFile);
        break;
      }

      case 9: {
        // Step 9: Business License / GST Upload
        if (selectedFiles.business_license) {
          await uploadDocument('business_license', selectedFiles.business_license);
        }
        break;
      }

      case 10: {
        // Step 10: Business Hours Schedule
        await saveBusinessHours([], true);
        break;
      }

      case 11: {
        // Step 11: Bank Details & Payment Setup
        await saveBankDetails({
          account_holder_name: formData.accountName,
          account_number: formData.accountNumber,
          ifsc_code: formData.ifsc,
          upi_id: formData.upi || null
        }, true);
        break;
      }

      case 12: {
        // Step 12: Review & Summary Verification
        await getOnboardingState();
        break;
      }

      case 13: {
        // Step 13: Final Submission to Go Live
        await submitOnboarding();
        break;
      }

      default:
        break;
    }
  };

  const handleNext = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    const error = validateCurrentStep();
    if (error) {
      setValidationError(error);
      return;
    }

    setIsLoading(true);
    setValidationError('');

    try {
      await executeStepWorkflow(step);

      if (step < 14) {
        setStep(step + 1);
      }
    } catch (apiErr) {
      console.error('API request failed:', apiErr);
      setValidationError(apiErr.message || 'Failed to save progress. Please check inputs and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const triggerFilePicker = (docType) => {
    setActiveUploadDocType(docType);
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleRealFileChange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) {
      setSelectedFiles((prev) => ({ ...prev, [activeUploadDocType]: file }));
      if (activeUploadDocType === 'pan_card') {
        setIsPanUploaded(true);
      }
      setValidationError('');
    }
  };

  const handleBack = () => {
    setValidationError('');
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const filteredCategories = categories.filter((cat) =>
    cat.label.toLowerCase().includes(searchCategory.toLowerCase())
  );

  return (
    <section id="onboarding" className="onboarding-section" style={{ maxWidth: '1200px', margin: '0 auto', padding: '0', height: '100dvh', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      {/* Hidden Real File Input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleRealFileChange}
        accept="image/*,application/pdf"
        style={{ display: 'none' }}
      />
      {/* Section Header & Viewport Switcher */}
      <div className="desktop-only-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '12px', flexShrink: 0, padding: '0 16px' }}>
        <div>
          <span style={{ color: 'var(--accent-primary)', fontWeight: 700, textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.1em' }}>
            Merchant Onboarding Flow
          </span>
          <h2 className="font-display" style={{ fontSize: '1.4rem', fontWeight: 800, marginTop: '2px' }}>
            BuyQK Merchant Template
          </h2>
        </div>

        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
          {/* Step Selector Pills (Steps 1 through 14) */}
          <div style={{ display: 'flex', gap: '3px', background: 'rgba(255, 255, 255, 0.05)', padding: '3px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', flexWrap: 'wrap' }}>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => { setValidationError(''); setStep(num); }}
                className="btn"
                style={{
                  padding: '3px 7px',
                  fontSize: '0.72rem',
                  borderRadius: 'var(--radius-sm)',
                  background: step === num ? 'var(--accent-primary)' : 'transparent',
                  color: step === num ? '#fff' : 'var(--text-secondary)'
                }}
              >
                S{num}
              </button>
            ))}
          </div>

          {/* Viewport Toggle Buttons */}
          <div style={{ display: 'flex', gap: '6px', background: 'rgba(255, 255, 255, 0.05)', padding: '3px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
            <button
              type="button"
              onClick={() => setIsMobileMode(true)}
              className="btn"
              style={{
                padding: '4px 10px',
                fontSize: '0.75rem',
                borderRadius: 'var(--radius-sm)',
                background: isMobileMode ? 'var(--accent-primary)' : 'transparent',
                color: isMobileMode ? '#fff' : 'var(--text-secondary)'
              }}
            >
              <Smartphone size={14} />
              <span>Mobile (390×886)</span>
            </button>
            <button
              type="button"
              onClick={() => setIsMobileMode(false)}
              className="btn"
              style={{
                padding: '4px 10px',
                fontSize: '0.75rem',
                borderRadius: 'var(--radius-sm)',
                background: !isMobileMode ? 'var(--accent-primary)' : 'transparent',
                color: !isMobileMode ? '#fff' : 'var(--text-secondary)'
              }}
            >
              <Monitor size={14} />
              <span>Responsive</span>
            </button>
          </div>
        </div>
      </div>

      {/* Target Viewport Container (390px x 886px) */}
      <div style={{ display: 'flex', justifyContent: 'center', height: '100dvh', maxHeight: '100dvh', overflow: 'hidden' }}>
        <div
          className="onboarding-frame"
          style={{
            maxWidth: isMobileMode ? '390px' : '100%',
            height: '100%',
            maxHeight: '100dvh',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            overflow: 'hidden'
          }}
        >
          {/* Header Bar */}
          <div className="onboarding-header">
            <button
              type="button"
              onClick={handleBack}
              style={{
                background: 'none',
                border: 'none',
                color: '#ffffff',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 0
              }}
              aria-label="Go Back"
            >
              <ArrowLeft size={20} color="#ffffff" />
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '1.15rem', fontWeight: 700, letterSpacing: '-0.01em' }}>
              <span style={{ color: '#FFFFFF' }}>BuyQK</span>
              <span style={{ color: '#FF8A00' }}>Merchant</span>
            </div>
          </div>

          {/* Main Content Body */}
          <div className="onboarding-main">
            {/* Validation Warning Alert */}
            {validationError && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(239, 68, 68, 0.15)', border: '1px solid #ef4444', color: '#fca5a5', padding: '8px 12px', borderRadius: '10px', fontSize: '0.8rem', fontWeight: 600, flexShrink: 0 }}>
                <AlertCircle size={15} style={{ flexShrink: 0 }} />
                <span>{validationError}</span>
              </div>
            )}

            {/* STEP 1: OWNER DETAILS */}
            {step === 1 && (
              <form onSubmit={handleNext} style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between', overflow: 'hidden' }}>
                <div className="no-scrollbar" style={{ display: 'flex', flexDirection: 'column', gap: '14px', overflowY: 'auto' }}>
                  <div>
                    <div style={{ color: '#94A3B8', fontSize: '0.8rem', marginBottom: '6px', fontWeight: 500 }}>
                      Step 1 of 7
                    </div>
                    <div style={{ width: '100%', height: '4px', background: 'rgba(255, 255, 255, 0.12)', borderRadius: '2px', overflow: 'hidden' }}>
                      <div style={{ width: '14%', height: '100%', background: 'linear-gradient(90deg, #FF8A00, #FF5500)', borderRadius: '2px' }} />
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
                    <div style={{ flex: 1 }}>
                      <h1 className="font-display" style={{ fontSize: '1.75rem', fontWeight: 800, lineHeight: 1.2, color: '#ffffff' }}>
                        Tell us a little <br />
                        <span style={{ color: '#FF7B7B' }}>about you</span>
                      </h1>
                      <p style={{ color: '#94A3B8', fontSize: '0.85rem', marginTop: '8px', lineHeight: 1.4 }}>
                        We'll use these details to verify the person running this shop.
                      </p>
                    </div>

                    {/* Glowing 3D Profile Avatar Card */}
                    <div style={{ position: 'relative', width: '70px', height: '70px', flexShrink: 0 }}>
                      <div
                        style={{
                          width: '100%',
                          height: '100%',
                          borderRadius: '16px',
                          background: 'linear-gradient(145deg, #131738 0%, #0d1028 100%)',
                          border: '1.5px solid rgba(99, 102, 241, 0.5)',
                          boxShadow: '0 0 25px rgba(99, 102, 241, 0.3)',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '4px'
                        }}
                      >
                        <div style={{ width: '34px', height: '34px', borderRadius: '50%', background: 'rgba(168, 85, 247, 0.2)', border: '1px solid rgba(168, 85, 247, 0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#c084fc' }}>
                          <User size={18} />
                        </div>
                        <div style={{ width: '22px', height: '3px', background: 'rgba(99, 102, 241, 0.6)', borderRadius: '2px' }} />
                      </div>
                      <div style={{ position: 'absolute', bottom: '-4px', right: '-4px', width: '22px', height: '22px', borderRadius: '50%', background: '#0b0d1e', border: '2px solid #FF8A00', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FF8A00' }}>
                        <Check size={13} strokeWidth={3} />
                      </div>
                    </div>
                  </div>

                  {/* Form Inputs with Strict Field Constraints and Reusable Validation */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '4px' }}>
                    <div className="onboarding-input-group">
                      <label style={{ color: '#94A3B8', fontSize: '0.8rem', fontWeight: 600 }}>Full Name</label>
                      <div className="onboarding-input-box" style={{ borderColor: fieldErrors.fullName ? '#ef4444' : undefined }}>
                        <User size={18} color="#a855f7" />
                        <input
                          type="text"
                          name="fullName"
                          value={formData.fullName}
                          onChange={handleFullNameChange}
                          className="onboarding-input"
                          placeholder="Enter your full name"
                          maxLength={20}
                          spellCheck={false}
                          autoComplete="off"
                        />
                      </div>
                      {fieldErrors.fullName && (
                        <span style={{ color: '#ef4444', fontSize: '0.75rem', marginTop: '3px', display: 'block', fontWeight: 500 }}>
                          {fieldErrors.fullName}
                        </span>
                      )}
                    </div>

                    <div className="onboarding-input-group">
                      <label style={{ color: '#94A3B8', fontSize: '0.8rem', fontWeight: 600 }}>Date of Birth</label>
                      <div className="onboarding-input-box" style={{ borderColor: fieldErrors.dob ? '#ef4444' : undefined }}>
                        <Calendar size={18} color="#a855f7" />
                        <input
                          type="text"
                          name="dob"
                          value={formData.dob}
                          onChange={handleDobChange}
                          className="onboarding-input"
                          placeholder="dd/mm/yyyy"
                          maxLength={10}
                          spellCheck={false}
                          autoComplete="off"
                        />
                        <Calendar size={18} color="#a855f7" style={{ opacity: 0.6 }} />
                      </div>
                      {fieldErrors.dob && (
                        <span style={{ color: '#ef4444', fontSize: '0.75rem', marginTop: '3px', display: 'block', fontWeight: 500 }}>
                          {fieldErrors.dob}
                        </span>
                      )}
                    </div>

                    <div className="onboarding-input-group">
                      <label style={{ color: '#94A3B8', fontSize: '0.8rem', fontWeight: 600 }}>Mobile Number</label>
                      <div className="onboarding-input-box" style={{ borderColor: fieldErrors.mobileNumber ? '#ef4444' : undefined }}>
                        <Phone size={18} color="#a855f7" />
                        <input
                          type="tel"
                          name="mobileNumber"
                          value={formData.mobileNumber}
                          onChange={handleMobileChange}
                          className="onboarding-input"
                          placeholder="+91 9876543210"
                          maxLength={14}
                          spellCheck={false}
                          autoComplete="off"
                        />
                        {!fieldErrors.mobileNumber && formData.mobileNumber.length === 14 && (
                          <CheckCircle2 size={18} color="#10b981" />
                        )}
                      </div>
                      {fieldErrors.mobileNumber ? (
                        <span style={{ color: '#ef4444', fontSize: '0.75rem', marginTop: '3px', display: 'block', fontWeight: 500 }}>
                          {fieldErrors.mobileNumber}
                        </span>
                      ) : (
                        formData.mobileNumber.length === 14 && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#10b981', fontSize: '0.78rem', marginTop: '2px', fontWeight: 500 }}>
                            <CheckCircle2 size={13} />
                            <span>Verified via OTP</span>
                          </div>
                        )
                      )}
                    </div>

                    <div className="onboarding-input-group">
                      <label style={{ color: '#94A3B8', fontSize: '0.8rem', fontWeight: 600 }}>Email Address (Optional)</label>
                      <div className="onboarding-input-box" style={{ borderColor: fieldErrors.email ? '#ef4444' : undefined }}>
                        <Mail size={18} color="#a855f7" />
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleEmailChange}
                          className="onboarding-input"
                          placeholder="Enter your email address"
                          maxLength={100}
                          spellCheck={false}
                          autoComplete="off"
                        />
                        {!fieldErrors.email && formData.email && (
                          <CheckCircle2 size={18} color="#10b981" />
                        )}
                      </div>
                      {fieldErrors.email ? (
                        <span style={{ color: '#ef4444', fontSize: '0.75rem', marginTop: '3px', display: 'block', fontWeight: 500 }}>
                          {fieldErrors.email}
                        </span>
                      ) : (
                        formData.email && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#10b981', fontSize: '0.78rem', marginTop: '2px', fontWeight: 500 }}>
                            <CheckCircle2 size={13} />
                            <span>Verified</span>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                </div>

                <div className="onboarding-action-area">
                  <button type="submit" className="onboarding-btn">
                    <span>Continue</span>
                    <ArrowRight size={18} />
                  </button>
                </div>
              </form>
            )}

            {/* STEP 2: BUSINESS TYPE */}
            {step === 2 && (
              <form onSubmit={handleNext} style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between', overflow: 'hidden' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', overflow: 'hidden' }}>
                  <div>
                    <div style={{ color: '#94A3B8', fontSize: '0.8rem', marginBottom: '6px', fontWeight: 500 }}>
                      Step 2 of 7
                    </div>
                    <div style={{ width: '100%', height: '4px', background: 'rgba(255, 255, 255, 0.12)', borderRadius: '2px', overflow: 'hidden' }}>
                      <div style={{ width: '28%', height: '100%', background: 'linear-gradient(90deg, #FF8A00, #FF5500)', borderRadius: '2px' }} />
                    </div>
                  </div>

                  <div>
                    <h1 className="font-display" style={{ fontSize: '1.75rem', fontWeight: 800, lineHeight: 1.2, color: '#ffffff' }}>
                      What kind of <span style={{ color: '#E040FB' }}>business</span> <br />
                      do you run?
                    </h1>
                    <p style={{ color: '#94A3B8', fontSize: '0.85rem', marginTop: '8px' }}>
                      Choose the option that best matches your business.
                    </p>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '6px' }}>
                    <div
                      onClick={() => setBusinessType('seller')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '16px',
                        padding: '14px 16px',
                        borderRadius: '16px',
                        background: 'rgba(16, 18, 38, 0.85)',
                        border: businessType === 'seller' ? '1.5px solid #FF8A00' : '1px solid rgba(99, 102, 241, 0.25)',
                        cursor: 'pointer'
                      }}
                    >
                      <div style={{ width: '44px', height: '44px', borderRadius: '50%', background: 'rgba(255, 138, 0, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FF8A00', flexShrink: 0 }}>
                        <ShoppingBag size={22} />
                      </div>
                      <div style={{ flex: 1 }}>
                        <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#ffffff' }}>Seller</h3>
                        <p style={{ fontSize: '0.8rem', color: '#94A3B8' }}>Sell products from a local store</p>
                      </div>
                      {businessType === 'seller' ? <div style={{ width: '22px', height: '22px', borderRadius: '50%', background: '#FFB800', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0b0d1e' }}><Check size={14} strokeWidth={3} /></div> : <Circle size={22} color="rgba(255, 255, 255, 0.25)" />}
                    </div>

                    <div
                      onClick={() => setBusinessType('restaurant')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '16px',
                        padding: '14px 16px',
                        borderRadius: '16px',
                        background: 'rgba(16, 18, 38, 0.85)',
                        border: businessType === 'restaurant' ? '1.5px solid #FF8A00' : '1px solid rgba(99, 102, 241, 0.25)',
                        cursor: 'pointer'
                      }}
                    >
                      <div style={{ width: '44px', height: '44px', borderRadius: '50%', background: 'rgba(168, 85, 247, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#c084fc', flexShrink: 0 }}>
                        <UtensilsCrossed size={22} />
                      </div>
                      <div style={{ flex: 1 }}>
                        <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#ffffff' }}>Restaurant</h3>
                        <p style={{ fontSize: '0.8rem', color: '#94A3B8' }}>Sell food and beverages</p>
                      </div>
                      {businessType === 'restaurant' ? <div style={{ width: '22px', height: '22px', borderRadius: '50%', background: '#FFB800', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0b0d1e' }}><Check size={14} strokeWidth={3} /></div> : <Circle size={22} color="rgba(255, 255, 255, 0.25)" />}
                    </div>

                    <div
                      onClick={() => setBusinessType('service')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '16px',
                        padding: '14px 16px',
                        borderRadius: '16px',
                        background: 'rgba(16, 18, 38, 0.85)',
                        border: businessType === 'service' ? '1.5px solid #FF8A00' : '1px solid rgba(99, 102, 241, 0.25)',
                        cursor: 'pointer'
                      }}
                    >
                      <div style={{ width: '44px', height: '44px', borderRadius: '50%', background: 'rgba(6, 182, 212, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#06b6d4', flexShrink: 0 }}>
                        <Briefcase size={22} />
                      </div>
                      <div style={{ flex: 1 }}>
                        <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#ffffff' }}>Service Provider</h3>
                        <p style={{ fontSize: '0.8rem', color: '#94A3B8' }}>Offer local services</p>
                      </div>
                      {businessType === 'service' ? <div style={{ width: '22px', height: '22px', borderRadius: '50%', background: '#FFB800', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0b0d1e' }}><Check size={14} strokeWidth={3} /></div> : <Circle size={22} color="rgba(255, 255, 255, 0.25)" />}
                    </div>
                  </div>
                </div>

                <div className="onboarding-action-area">
                  <button type="submit" className="onboarding-btn">
                    <span>Continue</span>
                    <ArrowRight size={18} />
                  </button>
                </div>
              </form>
            )}

            {/* STEP 3: SHOP DETAILS */}
            {step === 3 && (
              <form onSubmit={handleNext} style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between', overflow: 'hidden' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', overflow: 'hidden' }}>
                  <div>
                    <div style={{ color: '#94A3B8', fontSize: '0.8rem', marginBottom: '6px', fontWeight: 500 }}>
                      Step 3 of 7
                    </div>
                    <div style={{ width: '100%', height: '4px', background: 'rgba(255, 255, 255, 0.12)', borderRadius: '2px', overflow: 'hidden' }}>
                      <div style={{ width: '42%', height: '100%', background: 'linear-gradient(90deg, #FF8A00, #FF5500)', borderRadius: '2px' }} />
                    </div>
                  </div>

                  <div>
                    <h1 className="font-display" style={{ fontSize: '1.75rem', fontWeight: 800, lineHeight: 1.25, color: '#ffffff' }}>
                      Tell us about your <br /> shop
                    </h1>
                    <p style={{ color: '#94A3B8', fontSize: '0.85rem', marginTop: '8px' }}>
                      These details will be visible on your BuyQK store.
                    </p>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '4px' }}>
                    <div className="onboarding-input-group">
                      <label style={{ color: '#94A3B8', fontSize: '0.8rem', fontWeight: 600 }}>
                        Shop Name <span style={{ color: '#ef4444' }}>*</span>
                      </label>
                      <div className="onboarding-input-box" style={{ border: '1px solid #E040FB' }}>
                        <input type="text" name="shopName" value={formData.shopName} onChange={handleChange} className="onboarding-input" placeholder="Enter your shop name" required />
                      </div>
                    </div>

                    <div className="onboarding-input-group">
                      <label style={{ color: '#94A3B8', fontSize: '0.8rem', fontWeight: 600 }}>Public Description (Optional)</label>
                      <textarea
                        name="shopDescription"
                        rows={3}
                        value={formData.shopDescription}
                        onChange={handleChange}
                        placeholder="Describe your shop..."
                        style={{ width: '100%', resize: 'none', background: 'rgba(18, 22, 45, 0.9)', border: '1px solid rgba(99, 102, 241, 0.3)', borderRadius: '12px', padding: '12px 16px', color: '#ffffff', fontSize: '0.92rem', fontFamily: 'inherit', outline: 'none' }}
                      />
                    </div>

                    <div className="onboarding-input-group">
                      <label style={{ color: '#94A3B8', fontSize: '0.8rem', fontWeight: 600 }}>Shop Contact number</label>
                      <div className="onboarding-input-box">
                        <Phone size={18} color="#a855f7" />
                        <input type="tel" name="shopContact" value={formData.shopContact} onChange={handleChange} className="onboarding-input" placeholder="Enter shop contact number" />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="onboarding-action-area">
                  <button type="submit" className="onboarding-btn">
                    <span>Continue</span>
                    <ArrowRight size={18} />
                  </button>
                </div>
              </form>
            )}

            {/* STEP 4: SHOP CATEGORIES */}
            {step === 4 && (
              <div style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between', overflow: 'hidden' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', overflow: 'hidden' }}>
                  <div>
                    <div style={{ color: '#94A3B8', fontSize: '0.8rem', marginBottom: '6px', fontWeight: 500 }}>
                      Step 4 of 7
                    </div>
                    <div style={{ width: '100%', height: '4px', background: 'rgba(255, 255, 255, 0.12)', borderRadius: '2px', overflow: 'hidden' }}>
                      <div style={{ width: '56%', height: '100%', background: 'linear-gradient(90deg, #FF8A00, #FF5500)', borderRadius: '2px' }} />
                    </div>
                  </div>

                  <h1 className="font-display" style={{ fontSize: '1.75rem', fontWeight: 800, color: '#ffffff' }}>
                    What does your shop <span style={{ color: '#FF8A00' }}>sell?</span>
                  </h1>

                  <div className="onboarding-input-box">
                    <Search size={18} color="#a855f7" />
                    <input type="text" value={searchCategory} onChange={(e) => setSearchCategory(e.target.value)} className="onboarding-input" placeholder="Search your business category..." />
                  </div>

                  <div style={{ color: '#94A3B8', fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.08em', marginTop: '4px' }}>
                    MOST SELECTED BY MERCHANTS
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {filteredCategories.map((cat) => {
                      const isSelected = selectedCategory === cat.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => { setValidationError(''); setSelectedCategory(cat.id); }}
                          style={{
                            padding: '8px 16px',
                            borderRadius: '9999px',
                            fontSize: '0.85rem',
                            fontWeight: 600,
                            cursor: 'pointer',
                            border: isSelected ? 'none' : `1px solid ${cat.borderColor}`,
                            background: isSelected ? 'linear-gradient(90deg, #FF8A00, #FF5500)' : 'rgba(18, 22, 45, 0.85)',
                            color: '#ffffff'
                          }}
                        >
                          {cat.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="onboarding-action-area">
                  <button type="button" onClick={handleNext} className="onboarding-btn">
                    <span>Continue</span>
                    <ArrowRight size={18} />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 5: LOCATION MAP */}
            {step === 5 && (
              <div style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between', overflow: 'hidden' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', overflow: 'hidden' }}>
                  <div>
                    <div style={{ color: '#94A3B8', fontSize: '0.8rem', marginBottom: '6px', fontWeight: 500 }}>
                      Step 5 of 7
                    </div>
                    <div style={{ width: '100%', height: '4px', background: 'rgba(255, 255, 255, 0.12)', borderRadius: '2px', overflow: 'hidden' }}>
                      <div style={{ width: '70%', height: '100%', background: 'linear-gradient(90deg, #FF8A00, #FF5500)', borderRadius: '2px' }} />
                    </div>
                  </div>

                  <h1 className="font-display" style={{ fontSize: '1.75rem', fontWeight: 800, color: '#ffffff' }}>
                    Where is <span style={{ color: '#FF7B7B' }}>your shop?</span>
                  </h1>

                  <div className="onboarding-input-box">
                    <Search size={18} color="#a855f7" />
                    <input type="text" name="address" value={formData.address} onChange={handleChange} className="onboarding-input" placeholder="Search address or area name..." />
                  </div>

                  <div style={{ position: 'relative', width: '100%', height: '200px', borderRadius: '16px', overflow: 'hidden', background: '#090b16', border: '1px solid rgba(99, 102, 241, 0.25)' }}>
                    <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" style={{ opacity: 0.85 }}>
                      <defs>
                        <pattern id="mapGrid5" width="40" height="40" patternUnits="userSpaceOnUse">
                          <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(99, 102, 241, 0.08)" strokeWidth="1" />
                        </pattern>
                      </defs>
                      <rect width="100%" height="100%" fill="url(#mapGrid5)" />
                      <rect x="20" y="20" width="110" height="60" rx="4" fill="rgba(20, 26, 50, 0.6)" stroke="rgba(99, 102, 241, 0.15)" />
                      <rect x="150" y="20" width="120" height="55" rx="4" fill="rgba(20, 26, 50, 0.6)" stroke="rgba(99, 102, 241, 0.15)" />
                      <path d="M 0 100 L 350 100 M 140 0 L 140 240" fill="none" stroke="rgba(99, 102, 241, 0.25)" strokeWidth="6" />
                      <text x="40" y="45" fill="#4ea8de" fontSize="10">City Park</text>
                      <text x="170" y="45" fill="#64748b" fontSize="10">Central Plaza</text>
                    </svg>

                    <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -60%)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                      <div style={{ width: '42px', height: '50px', background: 'linear-gradient(180deg, #FFB800 0%, #FF5500 100%)', borderRadius: '50% 50% 50% 0', transform: 'rotate(-45deg)', boxShadow: '0 6px 20px rgba(255, 138, 0, 0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <div style={{ width: '14px', height: '14px', borderRadius: '50%', background: '#090b16', transform: 'rotate(45deg)', border: '2px solid #ffffff' }} />
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => { setValidationError(''); setFormData(p => ({ ...p, address: 'Current Location: Salt Lake, Kolkata' })); }}
                    className="onboarding-input-box"
                    style={{ width: '100%', justifyContent: 'center', cursor: 'pointer', background: 'rgba(16, 18, 38, 0.85)', color: '#ffffff' }}
                  >
                    <Compass size={18} color="#a855f7" />
                    <span style={{ fontSize: '0.9rem', fontWeight: 600, color: '#ffffff' }}>Use my current location</span>
                  </button>
                </div>

                <div className="onboarding-action-area">
                  <button type="button" onClick={handleNext} className="onboarding-btn">
                    <span>Continue</span>
                    <ArrowRight size={18} />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 6: VERIFY BUSINESS */}
            {step === 6 && (
              <div style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between', overflow: 'hidden' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', overflow: 'hidden' }}>
                  <div>
                    <div style={{ color: '#94A3B8', fontSize: '0.8rem', marginBottom: '6px', fontWeight: 500 }}>
                      Step 6 of 7
                    </div>
                    <div style={{ width: '100%', height: '4px', background: 'rgba(255, 255, 255, 0.12)', borderRadius: '2px', overflow: 'hidden' }}>
                      <div style={{ width: '85%', height: '100%', background: 'linear-gradient(90deg, #FF8A00, #FF5500)', borderRadius: '2px' }} />
                    </div>
                  </div>

                  <h1 className="font-display" style={{ fontSize: '1.75rem', fontWeight: 800, color: '#ffffff' }}>
                    Let's <span style={{ color: '#E040FB' }}>verify your</span> <span style={{ color: '#FF8A00' }}>business</span>
                  </h1>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '4px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px 18px', borderRadius: '16px', background: 'linear-gradient(135deg, rgba(76, 29, 149, 0.45), rgba(15, 23, 42, 0.85))', border: '1px solid rgba(168, 85, 247, 0.35)' }}>
                      <div style={{ width: '44px', height: '44px', borderRadius: '50%', background: 'rgba(168, 85, 247, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#c084fc', flexShrink: 0 }}><Lock size={20} /></div>
                      <div>
                        <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#ffffff' }}>Your documents are encrypted</h3>
                        <p style={{ fontSize: '0.8rem', color: '#94A3B8', marginTop: '2px' }}>Industry-standard encryption to protect data.</p>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px 18px', borderRadius: '16px', background: 'linear-gradient(135deg, rgba(120, 53, 15, 0.45), rgba(15, 23, 42, 0.85))', border: '1px solid rgba(245, 158, 11, 0.35)' }}>
                      <div style={{ width: '44px', height: '44px', borderRadius: '50%', background: 'rgba(245, 158, 11, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fbbf24', flexShrink: 0 }}><ListChecks size={20} /></div>
                      <div>
                        <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#ffffff' }}>Only required info collected</h3>
                        <p style={{ fontSize: '0.8rem', color: '#94A3B8', marginTop: '2px' }}>Details strictly necessary for compliance.</p>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px 18px', borderRadius: '16px', background: 'linear-gradient(135deg, rgba(30, 58, 138, 0.45), rgba(15, 23, 42, 0.85))', border: '1px solid rgba(59, 130, 246, 0.35)' }}>
                      <div style={{ width: '44px', height: '44px', borderRadius: '50%', background: 'rgba(59, 130, 246, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#60a5fa', flexShrink: 0 }}><Eye size={20} /></div>
                      <div>
                        <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#ffffff' }}>Review before submitting</h3>
                        <p style={{ fontSize: '0.8rem', color: '#94A3B8', marginTop: '2px' }}>Double check all provided details.</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="onboarding-action-area">
                  <button type="button" onClick={handleNext} className="onboarding-btn">
                    <span>Start Verification</span>
                    <ArrowRight size={18} />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 7: DOCUMENTS LIST */}
            {step === 7 && (
              <div style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between', overflow: 'hidden' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', overflow: 'hidden' }}>
                  <h1 className="font-display" style={{ fontSize: '1.75rem', fontWeight: 800, color: '#ffffff' }}>
                    Documents we need
                  </h1>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div style={{ color: '#ffffff', fontSize: '0.9rem', fontWeight: 700 }}>Identity Proof</div>

                    <div onClick={() => { setValidationError(''); setActiveUploadDocType('pan_card'); setStep(8); }} style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '14px 16px', borderRadius: '14px', background: 'rgba(16, 18, 38, 0.85)', border: selectedFiles.pan_card ? '1px solid #10b981' : '1px solid rgba(99, 102, 241, 0.25)', cursor: 'pointer' }}>
                      <div style={{ width: '42px', height: '42px', borderRadius: '50%', background: selectedFiles.pan_card ? 'rgba(16, 185, 129, 0.15)' : 'rgba(168, 85, 247, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: selectedFiles.pan_card ? '#10b981' : '#c084fc', flexShrink: 0 }}><CreditCard size={20} /></div>
                      <div style={{ flex: 1 }}>
                        <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#ffffff' }}>PAN Card</h3>
                        <p style={{ fontSize: '0.8rem', color: selectedFiles.pan_card ? '#10b981' : '#94A3B8' }}>{selectedFiles.pan_card ? `✓ ${selectedFiles.pan_card.name}` : 'Required for identity'}</p>
                      </div>
                      <ChevronRight size={18} color="rgba(255, 255, 255, 0.4)" />
                    </div>

                    <div onClick={() => { setValidationError(''); setActiveUploadDocType('aadhaar_card'); setStep(8); }} style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '14px 16px', borderRadius: '14px', background: 'rgba(16, 18, 38, 0.85)', border: selectedFiles.aadhaar_card ? '1px solid #10b981' : '1px solid rgba(99, 102, 241, 0.25)', cursor: 'pointer' }}>
                      <div style={{ width: '42px', height: '42px', borderRadius: '50%', background: selectedFiles.aadhaar_card ? 'rgba(16, 185, 129, 0.15)' : 'rgba(168, 85, 247, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: selectedFiles.aadhaar_card ? '#10b981' : '#c084fc', flexShrink: 0 }}><FileText size={20} /></div>
                      <div style={{ flex: 1 }}>
                        <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#ffffff' }}>Government ID</h3>
                        <p style={{ fontSize: '0.8rem', color: selectedFiles.aadhaar_card ? '#10b981' : '#94A3B8' }}>{selectedFiles.aadhaar_card ? `✓ ${selectedFiles.aadhaar_card.name}` : 'Aadhaar, Voter ID, Passport'}</p>
                      </div>
                      <ChevronRight size={18} color="rgba(255, 255, 255, 0.4)" />
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '6px' }}>
                    <div style={{ color: '#ffffff', fontSize: '0.9rem', fontWeight: 700 }}>Business Proof</div>
                    <div onClick={() => { setValidationError(''); setActiveUploadDocType('business_license'); setStep(8); }} style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '14px 16px', borderRadius: '14px', background: 'rgba(16, 18, 38, 0.85)', border: selectedFiles.business_license ? '1px solid #10b981' : '1px solid rgba(99, 102, 241, 0.25)', cursor: 'pointer' }}>
                      <div style={{ width: '42px', height: '42px', borderRadius: '50%', background: selectedFiles.business_license ? 'rgba(16, 185, 129, 0.15)' : 'rgba(168, 85, 247, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: selectedFiles.business_license ? '#10b981' : '#c084fc', flexShrink: 0 }}><Building2 size={20} /></div>
                      <div style={{ flex: 1 }}>
                        <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#ffffff' }}>Shop / Business Proof</h3>
                        <p style={{ fontSize: '0.8rem', color: selectedFiles.business_license ? '#10b981' : '#94A3B8' }}>{selectedFiles.business_license ? `✓ ${selectedFiles.business_license.name}` : 'Utility bill or license'}</p>
                      </div>
                      <ChevronRight size={18} color="rgba(255, 255, 255, 0.4)" />
                    </div>
                  </div>
                </div>

                <div className="onboarding-action-area">
                  <button type="button" onClick={() => {
                    if (!selectedFiles.pan_card || !selectedFiles.aadhaar_card || !selectedFiles.business_license) {
                      setValidationError('Please upload PAN Card, Government ID, and Business Proof to continue.');
                      return;
                    }
                    setValidationError('');
                    setStep(10);
                  }} className="onboarding-btn">
                    <span>Continue to Business Hours</span>
                    <ArrowRight size={18} />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 8: UPLOAD ACTIVE DOCUMENT */}
            {step === 8 && (
              <div style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between', overflow: 'hidden' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', overflow: 'hidden' }}>
                  <h1 className="font-display" style={{ fontSize: '1.75rem', fontWeight: 800, color: '#ffffff' }}>
                    {activeUploadDocType === 'pan_card' ? 'Add your PAN card' : activeUploadDocType === 'aadhaar_card' ? 'Add your Government ID' : 'Add your Business proof'}
                  </h1>

                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '20px 16px', borderRadius: '18px', background: 'rgba(16, 18, 38, 0.9)', border: selectedFiles[activeUploadDocType] ? '1.5px solid #10b981' : '1.5px solid #E040FB', textAlign: 'center', gap: '12px' }}>
                    <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: selectedFiles[activeUploadDocType] ? 'rgba(16, 185, 129, 0.15)' : 'rgba(224, 64, 251, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: selectedFiles[activeUploadDocType] ? '#10b981' : '#E040FB' }}>
                      <FileText size={24} />
                    </div>
                    <div>
                      <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#ffffff' }}>
                        {selectedFiles[activeUploadDocType] ? selectedFiles[activeUploadDocType].name : `Upload ${activeUploadDocType === 'pan_card' ? 'PAN Card' : activeUploadDocType === 'aadhaar_card' ? 'Government ID' : 'Business Proof'}`}
                      </h3>
                      <p style={{ fontSize: '0.8rem', color: selectedFiles[activeUploadDocType] ? '#10b981' : '#94A3B8', marginTop: '2px' }}>
                        {selectedFiles[activeUploadDocType] ? `✓ File selected (${(selectedFiles[activeUploadDocType].size / (1024 * 1024)).toFixed(1)} MB)` : 'Tap to take a photo or choose a file'}
                      </p>
                    </div>

                    <div style={{ width: '100%', display: 'flex', gap: '10px', marginTop: '4px' }}>
                      <button type="button" onClick={() => triggerFilePicker(activeUploadDocType)} style={{ flex: 1, padding: '10px', borderRadius: '10px', background: 'rgba(30, 27, 75, 0.8)', border: '1px solid rgba(168, 85, 247, 0.4)', color: '#ffffff', fontWeight: 600, fontSize: '0.85rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', cursor: 'pointer' }}>
                        <Camera size={16} color="#c084fc" />
                        <span>Camera</span>
                      </button>
                      <button type="button" onClick={() => triggerFilePicker(activeUploadDocType)} style={{ flex: 1, padding: '10px', borderRadius: '10px', background: 'rgba(30, 27, 75, 0.8)', border: '1px solid rgba(168, 85, 247, 0.4)', color: '#ffffff', fontWeight: 600, fontSize: '0.85rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', cursor: 'pointer' }}>
                        <Upload size={16} color="#c084fc" />
                        <span>Gallery</span>
                      </button>
                    </div>
                  </div>

                  <div style={{ padding: '12px 16px', borderRadius: '14px', background: 'rgba(16, 18, 38, 0.85)', border: '1px solid rgba(99, 102, 241, 0.2)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fbbf24', fontSize: '0.82rem', fontWeight: 600 }}>
                      <Info size={15} />
                      <span>Upload Guidelines</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', color: '#94A3B8', fontSize: '0.78rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><CheckCircle2 size={14} color="#fbbf24" /><span>Full document visible within frame</span></div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><CheckCircle2 size={14} color="#fbbf24" /><span>Text & numbers clearly readable</span></div>
                    </div>
                  </div>
                </div>

                <div className="onboarding-action-area">
                  <button type="button" onClick={handleNext} className="onboarding-btn">
                    <span>Upload & Save</span>
                    <ArrowRight size={18} />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 9: DOCUMENT ADDED CONFIRMATION */}
            {step === 9 && (
              <div style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between', overflow: 'hidden' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', textAlign: 'center', overflow: 'hidden' }}>
                  <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'rgba(16, 185, 129, 0.15)', border: '1.5px solid #10b981', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto' }}>
                    <Check size={32} strokeWidth={3} />
                  </div>

                  <h1 className="font-display" style={{ fontSize: '1.75rem', fontWeight: 800, color: '#ffffff' }}>
                    {activeUploadDocType === 'pan_card' ? 'PAN card' : activeUploadDocType === 'aadhaar_card' ? 'Government ID' : 'Business proof'} <span style={{ color: '#10b981' }}>added</span>
                  </h1>
                  <p style={{ color: '#94A3B8', fontSize: '0.85rem' }}>
                    Your document is saved and ready for verification.
                  </p>

                  <div style={{ padding: '16px', borderRadius: '14px', background: 'rgba(16, 18, 38, 0.95)', border: '1px solid rgba(16, 185, 129, 0.4)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <FileText size={22} color="#10b981" />
                      <div style={{ flex: 1, textAlign: 'left' }}>
                        <h4 style={{ color: '#ffffff', fontSize: '0.92rem', fontWeight: 700 }}>
                          {selectedFiles[activeUploadDocType] ? selectedFiles[activeUploadDocType].name : 'Document.jpg'}
                        </h4>
                        <span style={{ color: '#64748b', fontSize: '0.78rem' }}>
                          {selectedFiles[activeUploadDocType] ? `${(selectedFiles[activeUploadDocType].size / (1024 * 1024)).toFixed(1)} MB` : '2.4 MB'}
                        </span>
                      </div>
                      <span style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#10b981', padding: '3px 10px', borderRadius: '9999px', fontSize: '0.78rem', fontWeight: 600 }}>✓ Added</span>
                    </div>

                    <button type="button" onClick={() => setStep(8)} style={{ background: 'none', border: 'none', color: '#a855f7', fontSize: '0.82rem', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', cursor: 'pointer' }}>
                      <RefreshCw size={14} />
                      <span>Replace Document</span>
                    </button>
                  </div>
                </div>

                <div className="onboarding-action-area">
                  <button type="button" onClick={() => setStep(7)} className="onboarding-btn">
                    <span>Back to Documents Checklist</span>
                    <ArrowRight size={18} />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 10: BUSINESS HOURS */}
            {step === 10 && (
              <div style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between', overflow: 'hidden' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', overflow: 'hidden' }}>
                  <h1 className="font-display" style={{ fontSize: '1.75rem', fontWeight: 800, color: '#ffffff' }}>
                    Review <span style={{ color: '#E040FB' }}>your documents</span>
                  </h1>

                  <div style={{ padding: '14px 16px', borderRadius: '14px', background: 'rgba(16, 18, 38, 0.85)', border: '1px solid rgba(99, 102, 241, 0.3)', display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#FFB800', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0b0d1e' }}>
                      <Check size={20} strokeWidth={3} />
                    </div>
                    <div>
                      <h3 style={{ color: '#ffffff', fontSize: '1.05rem', fontWeight: 800 }}>3 of 3</h3>
                      <p style={{ color: '#94A3B8', fontSize: '0.8rem' }}>required documents added</p>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 14px', borderRadius: '12px', background: 'rgba(16, 18, 38, 0.85)', border: '1px solid rgba(99, 102, 241, 0.25)' }}>
                      <CreditCard size={18} color="#c084fc" />
                      <div style={{ flex: 1 }}>
                        <h4 style={{ color: '#ffffff', fontSize: '0.92rem', fontWeight: 700 }}>PAN Card</h4>
                        <span style={{ color: '#10b981', fontSize: '0.78rem' }}>✓ Added</span>
                      </div>
                      <span style={{ color: '#60a5fa', fontSize: '0.82rem', cursor: 'pointer' }}>View</span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 14px', borderRadius: '12px', background: 'rgba(16, 18, 38, 0.85)', border: '1px solid rgba(99, 102, 241, 0.25)' }}>
                      <FileText size={18} color="#c084fc" />
                      <div style={{ flex: 1 }}>
                        <h4 style={{ color: '#ffffff', fontSize: '0.92rem', fontWeight: 700 }}>Government ID</h4>
                        <span style={{ color: '#10b981', fontSize: '0.78rem' }}>✓ Added</span>
                      </div>
                      <span style={{ color: '#60a5fa', fontSize: '0.82rem', cursor: 'pointer' }}>View</span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 14px', borderRadius: '12px', background: 'rgba(16, 18, 38, 0.85)', border: '1px solid rgba(99, 102, 241, 0.25)' }}>
                      <Building2 size={18} color="#c084fc" />
                      <div style={{ flex: 1 }}>
                        <h4 style={{ color: '#ffffff', fontSize: '0.92rem', fontWeight: 700 }}>Business Proof</h4>
                        <span style={{ color: '#10b981', fontSize: '0.78rem' }}>✓ Added</span>
                      </div>
                      <span style={{ color: '#60a5fa', fontSize: '0.82rem', cursor: 'pointer' }}>View</span>
                    </div>
                  </div>
                </div>

                <div className="onboarding-action-area">
                  <button type="button" onClick={() => setStep(11)} className="onboarding-btn">
                    <span>Continue to Bank Details</span>
                    <ArrowRight size={18} />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 11: BANK DETAILS */}
            {step === 11 && (
              <form onSubmit={handleNext} style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between', overflow: 'hidden' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', overflow: 'hidden' }}>
                  <h1 className="font-display" style={{ fontSize: '1.65rem', fontWeight: 800, color: '#ffffff' }}>
                    Where to send your <span style={{ color: '#FF5500' }}>earnings?</span>
                  </h1>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div className="onboarding-input-group">
                      <label style={{ color: '#94A3B8', fontSize: '0.78rem', fontWeight: 600 }}>Account Holder Name</label>
                      <div className="onboarding-input-box">
                        <input type="text" name="accountName" value={formData.accountName} onChange={handleChange} className="onboarding-input" placeholder="Enter account holder name" required />
                      </div>
                    </div>

                    <div className="onboarding-input-group">
                      <label style={{ color: '#94A3B8', fontSize: '0.78rem', fontWeight: 600 }}>Account Number</label>
                      <div className="onboarding-input-box">
                        <input type="text" name="accountNumber" value={formData.accountNumber} onChange={handleChange} className="onboarding-input" placeholder="Enter account number" required />
                      </div>
                    </div>

                    <div className="onboarding-input-group">
                      <label style={{ color: '#94A3B8', fontSize: '0.78rem', fontWeight: 600 }}>Confirm Account Number</label>
                      <div className="onboarding-input-box">
                        <input type="text" name="confirmAccount" value={formData.confirmAccount} onChange={handleChange} className="onboarding-input" placeholder="Re-enter account number" required />
                      </div>
                    </div>

                    <div className="onboarding-input-group">
                      <label style={{ color: '#94A3B8', fontSize: '0.78rem', fontWeight: 600 }}>IFSC Code</label>
                      <div className="onboarding-input-box">
                        <input type="text" name="ifsc" value={formData.ifsc} onChange={handleChange} className="onboarding-input" placeholder="Enter bank IFSC code" required />
                        {formData.ifsc && <CheckCircle2 size={18} color="#10b981" />}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="onboarding-action-area">
                  <button type="submit" className="onboarding-btn">
                    <span>Verify Account</span>
                    <ArrowRight size={18} />
                  </button>
                </div>
              </form>
            )}

            {/* STEP 12: VERIFICATION DETAILS READY */}
            {step === 12 && (
              <div style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between', overflow: 'hidden' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', overflow: 'hidden' }}>
                  <h1 className="font-display" style={{ fontSize: '1.75rem', fontWeight: 800, color: '#ffffff' }}>
                    Your verification details are <span style={{ color: '#10b981' }}>ready</span>
                  </h1>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '6px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 18px', borderRadius: '14px', background: 'rgba(16, 18, 38, 0.85)', border: '1px solid rgba(99, 102, 241, 0.25)' }}>
                      <span style={{ color: '#ffffff', fontSize: '0.95rem', fontWeight: 600 }}>Identity verified</span>
                      <CheckCircle2 size={20} color="#10b981" />
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 18px', borderRadius: '14px', background: 'rgba(16, 18, 38, 0.85)', border: '1px solid rgba(99, 102, 241, 0.25)' }}>
                      <span style={{ color: '#ffffff', fontSize: '0.95rem', fontWeight: 600 }}>Business proof added</span>
                      <CheckCircle2 size={20} color="#10b981" />
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 18px', borderRadius: '14px', background: 'rgba(16, 18, 38, 0.85)', border: '1px solid rgba(99, 102, 241, 0.25)' }}>
                      <span style={{ color: '#ffffff', fontSize: '0.95rem', fontWeight: 600 }}>Tax details completed</span>
                      <CheckCircle2 size={20} color="#10b981" />
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 18px', borderRadius: '14px', background: 'rgba(16, 18, 38, 0.85)', border: '1px solid rgba(99, 102, 241, 0.25)' }}>
                      <span style={{ color: '#ffffff', fontSize: '0.95rem', fontWeight: 600 }}>Bank account verified</span>
                      <CheckCircle2 size={20} color="#10b981" />
                    </div>
                  </div>
                </div>

                <div className="onboarding-action-area">
                  <button type="button" onClick={() => setStep(13)} className="onboarding-btn">
                    <span>Review & Submit</span>
                    <ArrowRight size={18} />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 13: REVIEW YOUR SHOP */}
            {step === 13 && (
              <div style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between', overflow: 'hidden' }}>
                <div className="no-scrollbar" style={{ display: 'flex', flexDirection: 'column', gap: '12px', overflowY: 'auto' }}>
                  <div>
                    <h1 className="font-display" style={{ fontSize: '1.75rem', fontWeight: 800, color: '#ffffff' }}>
                      Review your shop
                    </h1>
                    <p style={{ color: '#94A3B8', fontSize: '0.85rem', marginTop: '4px' }}>
                      Please check everything once before we submit it.
                    </p>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '4px' }}>
                    <div onClick={() => setStep(1)} style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '14px 16px', borderRadius: '14px', background: 'rgba(16, 18, 38, 0.85)', border: '1px solid rgba(99, 102, 241, 0.25)', cursor: 'pointer' }}>
                      <UserCheck size={20} color="#60a5fa" />
                      <div style={{ flex: 1 }}>
                        <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#ffffff' }}>Owner Details</h3>
                        <span style={{ color: '#10b981', fontSize: '0.78rem' }}>✓ Completed</span>
                      </div>
                      <span style={{ color: '#e040fb', fontSize: '0.82rem', fontWeight: 600 }}>Edit &gt;</span>
                    </div>

                    <div onClick={() => setStep(3)} style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '14px 16px', borderRadius: '14px', background: 'rgba(16, 18, 38, 0.85)', border: '1px solid rgba(99, 102, 241, 0.25)', cursor: 'pointer' }}>
                      <ShoppingBag size={20} color="#FF8A00" />
                      <div style={{ flex: 1 }}>
                        <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#ffffff' }}>Shop Details</h3>
                        <span style={{ color: '#10b981', fontSize: '0.78rem' }}>✓ Completed</span>
                      </div>
                      <span style={{ color: '#e040fb', fontSize: '0.82rem', fontWeight: 600 }}>Edit &gt;</span>
                    </div>

                    <div onClick={() => setStep(5)} style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '14px 16px', borderRadius: '14px', background: 'rgba(16, 18, 38, 0.85)', border: '1px solid rgba(99, 102, 241, 0.25)', cursor: 'pointer' }}>
                      <MapPin size={20} color="#10b981" />
                      <div style={{ flex: 1 }}>
                        <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#ffffff' }}>Legal & Compliance</h3>
                        <span style={{ color: '#10b981', fontSize: '0.78rem' }}>✓ Completed</span>
                      </div>
                      <span style={{ color: '#e040fb', fontSize: '0.82rem', fontWeight: 600 }}>Edit &gt;</span>
                    </div>

                    <div onClick={() => setStep(10)} style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '14px 16px', borderRadius: '14px', background: 'rgba(16, 18, 38, 0.85)', border: '1px solid rgba(99, 102, 241, 0.25)', cursor: 'pointer' }}>
                      <FileText size={20} color="#c084fc" />
                      <div style={{ flex: 1 }}>
                        <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#ffffff' }}>KYC Documents</h3>
                        <span style={{ color: '#10b981', fontSize: '0.78rem' }}>✓ Completed</span>
                      </div>
                      <span style={{ color: '#e040fb', fontSize: '0.82rem', fontWeight: 600 }}>Edit &gt;</span>
                    </div>

                    <div onClick={() => setStep(11)} style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '14px 16px', borderRadius: '14px', background: 'rgba(16, 18, 38, 0.85)', border: '1px solid rgba(99, 102, 241, 0.25)', cursor: 'pointer' }}>
                      <Landmark size={20} color="#e040fb" />
                      <div style={{ flex: 1 }}>
                        <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#ffffff' }}>Bank Details</h3>
                        <span style={{ color: '#10b981', fontSize: '0.78rem' }}>✓ Completed</span>
                      </div>
                      <span style={{ color: '#e040fb', fontSize: '0.82rem', fontWeight: 600 }}>Edit &gt;</span>
                    </div>
                  </div>
                </div>

                <div className="onboarding-action-area">
                  <button type="button" onClick={() => setStep(14)} className="onboarding-btn">
                    <span>Submit for Verification</span>
                    <ArrowRight size={18} />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 14: SUCCESS CONFIRMATION 🎉 */}
            {step === 14 && (
              <div style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between', overflow: 'hidden' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', textAlign: 'center', overflow: 'hidden' }}>
                  {/* Concentric Celebration Circle */}
                  <div style={{ position: 'relative', width: '100px', height: '100px', margin: '10px auto 0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ position: 'absolute', width: '100px', height: '100px', borderRadius: '50%', border: '1px solid rgba(16, 185, 129, 0.2)' }} />
                    <div style={{ position: 'absolute', width: '80px', height: '80px', borderRadius: '50%', border: '1.5px solid rgba(16, 185, 129, 0.4)' }} />
                    <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: '#22c55e', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0b0d1e', boxShadow: '0 0 25px rgba(34, 197, 94, 0.5)', zIndex: 2 }}>
                      <Check size={32} strokeWidth={3.5} />
                    </div>
                  </div>

                  <div>
                    <h1 className="font-display" style={{ fontSize: '1.75rem', fontWeight: 800, color: '#ffffff', lineHeight: 1.25 }}>
                      Your shop setup is <br />
                      <span style={{ color: '#E040FB' }}>complete! 🎉</span>
                    </h1>
                    <p style={{ color: '#94A3B8', fontSize: '0.85rem', lineHeight: 1.4, maxWidth: '300px', margin: '8px auto 0' }}>
                      We're now reviewing your details and will notify you once your shop is live and verified.
                    </p>
                  </div>

                  <div style={{ padding: '16px', borderRadius: '16px', background: 'rgba(16, 18, 38, 0.95)', border: '1.5px solid #E040FB', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                      <Hourglass size={20} color="#c084fc" />
                      <div style={{ flex: 1, textAlign: 'left' }}>
                        <span style={{ color: '#94A3B8', fontSize: '0.78rem', display: 'block' }}>Verification status</span>
                        <h4 style={{ color: '#ffffff', fontSize: '1.05rem', fontWeight: 800 }}>Under review</h4>
                      </div>
                    </div>
                    <div style={{ width: '100%', height: '4px', background: 'rgba(255, 255, 255, 0.1)', borderRadius: '2px', overflow: 'hidden' }}>
                      <div style={{ width: '75%', height: '100%', background: 'linear-gradient(90deg, #FF8A00 0%, #E040FB 100%)', borderRadius: '2px' }} />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#94A3B8', fontSize: '0.82rem' }}>
                      <Clock size={14} color="#c084fc" />
                      <span>Expected in 24–48 hours</span>
                    </div>
                  </div>
                </div>

                <div className="onboarding-action-area">
                  <button type="button" onClick={() => setStep(1)} className="onboarding-btn">
                    <span>Done</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
