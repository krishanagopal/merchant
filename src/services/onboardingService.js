import { apiRequest } from './api';

// Helper to normalize UI category label to API allowed string enum
export const normalizeCategory = (catLabel) => {
  if (!catLabel) return 'grocery';
  const lower = catLabel.toLowerCase();
  if (lower.includes('grocery') || lower.includes('fruit')) return 'grocery';
  if (lower.includes('pharmacy') || lower.includes('medical')) return 'pharmacy';
  if (lower.includes('electronics')) return 'electronics';
  if (lower.includes('bakery')) return 'bakery';
  if (lower.includes('dairy')) return 'dairy';
  if (lower.includes('restaurant') || lower.includes('cafe')) return 'restaurant';
  if (lower.includes('fashion')) return 'fashion';
  if (lower.includes('hardware') || lower.includes('stationery')) return 'hardware';
  if (lower.includes('toys')) return 'toys';
  if (lower.includes('gifts')) return 'gifts';
  return 'grocery';
};

/**
 * Fetch full current onboarding state (partner, business_hours, bank_account, documents, missing_required_documents)
 */
export async function getOnboardingState() {
  return await apiRequest('/api/v1/merchant/onboarding', {
    method: 'GET'
  });
}

/**
 * Step 1: Save Business Category
 */
export async function saveCategory(category, isDraft = false) {
  const normalized = normalizeCategory(category);
  const endpoint = `/api/v1/merchant/onboarding/category${isDraft ? '?draft=true' : ''}`;
  return await apiRequest(endpoint, {
    method: 'PATCH',
    body: { categories: [normalized] }
  });
}

/**
 * Save Partner Type (seller / service)
 */
export async function savePartnerType(partnerType = 'seller', isDraft = false) {
  const endpoint = `/api/v1/merchant/onboarding/partner-type${isDraft ? '?draft=true' : ''}`;
  return await apiRequest(endpoint, {
    method: 'PATCH',
    body: { partner_type: partnerType }
  });
}

/**
 * Step 2: Save Shop & Owner Details
 */
export async function saveShopDetails(details = {}, isDraft = false) {
  const endpoint = `/api/v1/merchant/onboarding/shop-details${isDraft ? '?draft=true' : ''}`;
  const body = {};

  if (details.shopName || details.shop_name) body.shop_name = details.shopName || details.shop_name;
  if (details.fullName || details.owner_name) body.owner_name = details.fullName || details.owner_name;
  if (details.mobileNumber || details.mobile) body.mobile = details.mobileNumber || details.mobile;
  if (details.gstin) body.gstin = details.gstin;
  if (details.shopDescription || details.description) body.description = details.shopDescription || details.description;
  if (details.logoUrl || details.logo_url) body.logo_url = details.logoUrl || details.logo_url;

  return await apiRequest(endpoint, {
    method: 'PATCH',
    body
  });
}

/**
 * Step 3: Save Shop Location
 */
export async function saveLocation(location = {}, isDraft = false) {
  const endpoint = `/api/v1/merchant/onboarding/location${isDraft ? '?draft=true' : ''}`;
  const body = {};

  if (typeof location === 'string') {
    body.street = location;
    body.locality = 'Main City';
    body.city = 'Mumbai';
    body.state = 'Maharashtra';
    body.pincode = '400001';
    body.shop_no = '101';
  } else {
    if (location.shop_no || location.shopNo) body.shop_no = location.shop_no || location.shopNo || '101';
    if (location.street || location.address) body.street = location.street || location.address || 'Main Street';
    if (location.locality) body.locality = location.locality || 'Locality';
    if (location.city) body.city = location.city || 'City';
    if (location.pincode) body.pincode = location.pincode || '400001';
    if (location.state) body.state = location.state || 'State';
    if (location.lat !== undefined) body.lat = Number(location.lat);
    if (location.lng !== undefined) body.lng = Number(location.lng);
    if (location.delivery_radius_km !== undefined) body.delivery_radius_km = Number(location.delivery_radius_km);
  }

  return await apiRequest(endpoint, {
    method: 'PATCH',
    body
  });
}

/**
 * Step 4: Save 7-Day Business Hours Schedule
 */
export async function saveBusinessHours(hoursArray = [], isDraft = false) {
  const endpoint = `/api/v1/merchant/onboarding/business-hours${isDraft ? '?draft=true' : ''}`;

  // Format array to ensure all 7 days (0..6) exist
  const formattedHours = Array.from({ length: 7 }, (_, dayIndex) => {
    const existing = Array.isArray(hoursArray) ? hoursArray.find((h) => h.day_of_week === dayIndex) : null;
    if (existing) {
      return {
        day_of_week: dayIndex,
        is_open: Boolean(existing.is_open),
        opens_at: existing.is_open ? (existing.opens_at || '09:00:00') : null,
        closes_at: existing.is_open ? (existing.closes_at || '21:00:00') : null
      };
    }
    return {
      day_of_week: dayIndex,
      is_open: true,
      opens_at: '09:00:00',
      closes_at: '21:00:00'
    };
  });

  return await apiRequest(endpoint, {
    method: 'PUT',
    body: formattedHours
  });
}

/**
 * Step 5: Save Bank & Payment Setup Details
 */
export async function saveBankDetails(bankDetails = {}, isDraft = false) {
  const endpoint = `/api/v1/merchant/onboarding/bank-details${isDraft ? '?draft=true' : ''}`;
  const body = {};

  const accountHolder = bankDetails.accountName || bankDetails.account_holder_name;
  if (accountHolder) body.account_holder_name = accountHolder;

  const bankName = bankDetails.bankName || bankDetails.bank_name || 'HDFC Bank';
  if (bankName) body.bank_name = bankName;

  const accNum = bankDetails.accountNumber || bankDetails.account_number;
  if (accNum) body.account_number = accNum;

  const ifsc = bankDetails.ifsc || bankDetails.ifsc_code;
  if (ifsc) body.ifsc_code = String(ifsc).toUpperCase().trim();

  const upi = bankDetails.upi || bankDetails.upi_id;
  if (upi) body.upi_id = upi;

  return await apiRequest(endpoint, {
    method: 'PATCH',
    body
  });
}

/**
 * Step 6: Upload KYC Document (Multipart FormData)
 */
export async function uploadDocument(docType, file) {
  if (!file) {
    throw new Error('Please select a valid document file to upload.');
  }

  const formData = new FormData();
  formData.append('doc_type', docType);
  formData.append('file', file);

  return await apiRequest('/api/v1/merchant/onboarding/documents', {
    method: 'POST',
    body: formData
  });
}

/**
 * Step 7: Final Submit Merchant Onboarding to Go Live
 */
export async function submitOnboarding() {
  return await apiRequest('/api/v1/merchant/onboarding/submit', {
    method: 'POST'
  });
}

/**
 * Dashboard: Toggle Shop Order Availability
 */
export async function toggleAvailability(isAvailable) {
  return await apiRequest('/api/v1/merchant/onboarding/availability', {
    method: 'POST',
    body: { is_available: Boolean(isAvailable) }
  });
}
