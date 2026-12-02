// controllers/application.controllers.js
// COMPLETE UPDATE: All S3 references replaced with local storage

import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";

// CHANGED: Import from localStorage instead of s3Service
import { 
  processUploadedFiles,      // was: processUploadedFilesS3
  moveFileToFolder,           // same name but different implementation
  getFileDownloadUrl,         // now returns local URLs
  getSecureFileUrl            // now returns local URLs
} from "../utils/localStorage.js";

import { notifyAdminNewApplication, notifyUserStatusUpdate } from "../utils/emailService.js";
import mongoose from "mongoose";
import crypto from "crypto";

// Import models
import { User } from "../models/user.model.js";
import { Application } from "../models/application.model.js";
import { Notification } from "../models/notification.model.js";

// Helper functions (unchanged)
const generateApplicationId = (prefix) => {
  const timestamp = Date.now().toString().slice(-6);
  const random = crypto.randomBytes(3).toString('hex');
  return `${prefix}-${timestamp}-${random}`;
};

const createNotification = async (userId, applicationId, type, title, message) => {
  try {
    const notification = await Notification.create({
      userId,
      applicationId,
      type,
      title,
      message
    });
    return notification;
  } catch (error) {
    console.error("Error creating notification:", error);
    return null;
  }
};

// ============================================
// BIRTH CERTIFICATE
// ============================================
const submitBirthCertificateApplication = asyncHandler(async (req, res) => {
  const { 
    financialYear, childName, dateOfBirth, placeOfBirth, gender,
    fatherName, motherName, applicantFullNameEnglish, applicantFullNameDevanagari,
    whatsappNumber, email, address, utrNumber,
    permanentAddressParent, parentsAddressAtBirth,
    fatherOccupation, motherOccupation,
  } = req.body;
  
  // Validations
  if (!financialYear || !childName || !dateOfBirth || !fatherName || !motherName || 
      !applicantFullNameEnglish || !applicantFullNameDevanagari || !whatsappNumber || 
      !address || !utrNumber) {
    throw new ApiError(400, "Missing required fields");
  }

  // Date validation
  let birthDate;
  if (/^([0-2]\d|3[01])-([0-1]\d)-(\d{4})$/.test(dateOfBirth)) {
    const [dd, mm, yyyy] = dateOfBirth.split('-').map(Number);
    birthDate = new Date(yyyy, mm - 1, dd);
  } else if (/^(\d{4})-(\d{2})-(\d{2})$/.test(dateOfBirth)) {
    const [yyyy, mm, dd] = dateOfBirth.split('-').map(Number);
    birthDate = new Date(yyyy, mm - 1, dd);
  } else {
    throw new ApiError(400, "Invalid date format. Use dd-mm-yyyy or yyyy-mm-dd");
  }
  if (isNaN(birthDate.getTime())) {
    throw new ApiError(400, "Invalid date provided");
  }

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new ApiError(400, "Invalid email format");
  }
  if (!/^\d{10}$/.test(whatsappNumber)) {
    throw new ApiError(400, "Invalid WhatsApp number. Must be 10 digits");
  }
  if (!['Male', 'Female', 'Other'].includes(gender)) {
    throw new ApiError(400, "Invalid gender");
  }
  
  const receiptFiles = (req.files && (req.files.paymentReceipt || [])) || [];
  if (receiptFiles.length === 0) {
    throw new ApiError(400, "Payment receipt image is required");
  }
  const allowedImageTypes = ['image/jpeg','image/jpg','image/png'];
  if (!allowedImageTypes.includes(receiptFiles[0].mimetype)) {
    throw new ApiError(400, 'Payment receipt must be a JPG or PNG image');
  }

  // CHANGED: Use local storage
  const documentFiles = req.files && req.files.documents ? req.files.documents : [];
  const allFiles = [...receiptFiles, ...documentFiles];
  const uploadedFiles = await processUploadedFiles(allFiles, 'unverified');

  const receiptUpload = uploadedFiles.find(f => f.originalName === receiptFiles[0].originalname) || uploadedFiles[0];
  if (receiptUpload) {
    receiptUpload.isPaymentReceipt = true;
  }
  
  const applicationId = generateApplicationId('BIRTH');
  const applicationData = {
    applicationId,
    applicantId: req.user._id,
    documentType: 'birth_certificate',
    uploadedFiles,
    paymentDetails: {
      amount: 20,
      paymentStatus: 'completed',
      utrNumber,
      receiptUrl: receiptUpload?.filePath || receiptUpload?.s3Key || ''
    }
  };
  
  const formData = {
    financialYear, childName, dateOfBirth: birthDate, placeOfBirth,
    permanentAddressParent, parentsAddressAtBirth, gender,
    fatherName, motherName, applicantFullNameEnglish, applicantFullNameDevanagari,
    whatsappNumber, email, address, utrNumber,
    fatherOccupation, motherOccupation
  };
  
  const application = await Application.createWithFormData(applicationData, formData);
  
  await createNotification(
    req.user._id, application._id, 'application_submitted',
    'Birth Certificate Application Submitted',
    `Your application for ${childName}'s birth certificate has been submitted successfully.`
  );
  await notifyAdminNewApplication(application, req.user.fullName);
  
  return res.status(201).json(
    new ApiResponse(201, application, "Birth certificate application submitted successfully")
  );
});

// ============================================
// DEATH CERTIFICATE
// ============================================
const submitDeathCertificateApplication = asyncHandler(async (req, res) => {
  const { 
    financialYear, nameOfDeceased, aadhaarNumber, address, dateOfDeath,
    causeOfDeath, applicantFullNameEnglish, whatsappNumber, email,
    paymentOption, utrNumber
  } = req.body;
  
  if (!financialYear || !nameOfDeceased || !address || !dateOfDeath || 
      !causeOfDeath || !applicantFullNameEnglish || !whatsappNumber || !utrNumber) {
    throw new ApiError(400, 'Missing required fields');
  }

  // Date validation
  let parsedDate;
  if (/^([0-2]\d|3[01])-([0-1]\d)-(\d{4})$/.test(dateOfDeath)) {
    const [dd, mm, yyyy] = dateOfDeath.split('-').map(Number);
    parsedDate = new Date(yyyy, mm - 1, dd);
  } else if (/^(\d{4})-(\d{2})-(\d{2})$/.test(dateOfDeath)) {
    const [yyyy, mm, dd] = dateOfDeath.split('-').map(Number);
    parsedDate = new Date(yyyy, mm - 1, dd);
  } else {
    throw new ApiError(400, 'Invalid date format. Use dd-mm-yyyy or yyyy-mm-dd');
  }
  if (isNaN(parsedDate.getTime())) {
    throw new ApiError(400, 'Invalid date provided');
  }

  if (aadhaarNumber && !/^\d{12}$/.test(aadhaarNumber)) {
    throw new ApiError(400, 'Aadhaar must be 12 digits');
  }
  if (!/^\d{10}$/.test(whatsappNumber)) {
    throw new ApiError(400, 'WhatsApp must be 10 digits');
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new ApiError(400, 'Invalid email format');
  }
  if (paymentOption && paymentOption !== 'UPI') {
    throw new ApiError(400, 'Only UPI payment is supported currently');
  }

  const receiptFiles = (req.files && (req.files.paymentReceipt || [])) || [];
  if (receiptFiles.length === 0) {
    throw new ApiError(400, 'Payment receipt image is required');
  }
  const allowedImageTypes = ['image/jpeg','image/jpg','image/png'];
  if (!allowedImageTypes.includes(receiptFiles[0].mimetype)) {
    throw new ApiError(400, 'Payment receipt must be a JPG or PNG image');
  }

  // CHANGED: Use local storage
  const documentFiles = req.files && req.files.documents ? req.files.documents : [];
  const allFiles = [...receiptFiles, ...documentFiles];
  const uploadedFiles = await processUploadedFiles(allFiles, 'unverified');

  const receiptUpload = uploadedFiles.find(f => f.originalName === receiptFiles[0].originalname) || uploadedFiles[0];
  if (receiptUpload) {
    receiptUpload.isPaymentReceipt = true;
  }

  const applicationId = generateApplicationId('DEATH');
  const applicationData = {
    applicationId,
    applicantId: req.user._id,
    documentType: 'death_certificate',
    uploadedFiles,
    paymentDetails: {
      amount: 20,
      paymentStatus: 'completed',
      utrNumber,
      receiptUrl: receiptUpload?.filePath || receiptUpload?.s3Key || ''
    }
  };

  const formData = {
    financialYear, deceasedName: nameOfDeceased, aadhaarNumber, address,
    dateOfDeath: parsedDate, causeOfDeath, applicantFullNameEnglish,
    whatsappNumber, email, paymentOption: 'UPI', utrNumber
  };

  const application = await Application.createWithFormData(applicationData, formData);
  
  await createNotification(
    req.user._id, application._id, 'application_submitted',
    'Death Certificate Application Submitted',
    `Your application for ${nameOfDeceased}'s death certificate has been submitted successfully.`
  );
  
  return res.status(201).json(
    new ApiResponse(201, application, 'Death certificate application submitted successfully')
  );
});

// ============================================
// MARRIAGE CERTIFICATE
// ============================================
const submitMarriageCertificateApplication = asyncHandler(async (req, res) => {
  const { 
    dateOfMarriage, placeOfMarriage,
    HusbandName, HusbandAadhaar, HusbandAge, HusbandFatherName, HusbandAddress, HusbandOccupation,
    wifeName, wifeAadhaar, wifeAge, wifeFatherName, wifeAddress, wifeOccupation,
    applicantFullName, whatsappNumber, email, utrNumber
  } = req.body;
  
  if (!dateOfMarriage || !placeOfMarriage || !HusbandName || !HusbandAadhaar || 
      !wifeName || !wifeAadhaar || !applicantFullName || !whatsappNumber || !utrNumber) {
    throw new ApiError(400, "Missing required fields");
  }
  
  const marriageDate = new Date(dateOfMarriage);
  if (isNaN(marriageDate.getTime())) {
    throw new ApiError(400, "Invalid date format for date of marriage");
  }
  
  if (isNaN(HusbandAge) || HusbandAge < 21) {
    throw new ApiError(400, "Groom's age must be at least 21 years");
  }
  if (isNaN(wifeAge) || wifeAge < 18) {
    throw new ApiError(400, "Bride's age must be at least 18 years");
  }
  if (!/^\d{12}$/.test(HusbandAadhaar)) {
    throw new ApiError(400, "Husband's Aadhaar must be 12 digits");
  }
  if (!/^\d{12}$/.test(wifeAadhaar)) {
    throw new ApiError(400, "Wife's Aadhaar must be 12 digits");
  }
  if (!/^\d{10}$/.test(whatsappNumber)) {
    throw new ApiError(400, "WhatsApp number must be 10 digits");
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new ApiError(400, "Invalid email format");
  }
  
  const receiptFiles = (req.files && (req.files.paymentReceipt || [])) || [];
  if (receiptFiles.length === 0) {
    throw new ApiError(400, "Payment receipt image is required");
  }
  const allowedImageTypes = ['image/jpeg','image/jpg','image/png'];
  if (!allowedImageTypes.includes(receiptFiles[0].mimetype)) {
    throw new ApiError(400, 'Payment receipt must be a JPG or PNG image');
  }
  
  // CHANGED: Use local storage
  const documentFiles = req.files && req.files.documents ? req.files.documents : [];
  const allFiles = [...receiptFiles, ...documentFiles];
  const uploadedFiles = await processUploadedFiles(allFiles, 'unverified');
  
  const receiptUpload = uploadedFiles.find(f => f.originalName === receiptFiles[0].originalname) || uploadedFiles[0];
  if (receiptUpload) {
    receiptUpload.isPaymentReceipt = true;
  }
  
  const applicationId = generateApplicationId('MARRIAGE');
  const applicationData = {
    applicationId,
    applicantId: req.user._id,
    documentType: 'marriage_certificate',
    uploadedFiles,
    paymentDetails: {
      amount: 20,
      paymentStatus: 'completed',
      utrNumber,
      receiptUrl: receiptUpload?.filePath || receiptUpload?.s3Key || ''
    }
  };
  
  const formData = {
    dateOfMarriage: marriageDate, placeOfMarriage,
    HusbandName, HusbandAadhaar, HusbandAge: parseInt(HusbandAge),
    HusbandFatherName, HusbandAddress, HusbandOccupation,
    wifeName, wifeAadhaar, wifeAge: parseInt(wifeAge),
    wifeFatherName, wifeAddress, wifeOccupation,
    applicantFullName, whatsappNumber, email, utrNumber
  };
  
  const application = await Application.createWithFormData(applicationData, formData);
  
  await createNotification(
    req.user._id, application._id, 'application_submitted',
    'Marriage Certificate Application Submitted',
    `Your marriage certificate application for ${HusbandName} and ${wifeName} has been submitted successfully.`
  );
  await notifyAdminNewApplication(application, req.user.fullName);
  
  return res.status(201).json(
    new ApiResponse(201, application, "Marriage certificate application submitted successfully")
  );
});

// ============================================
// LAND RECORD 8A
// ============================================
const submitLandRecord8AApplication = asyncHandler(async (req, res) => {
  const { 
    ownersName, village, whatsappNumber, email,
    taluka, district, accountNumber, utrNumber, paymentOption
  } = req.body;
  
  if (!ownersName || !village || !whatsappNumber || !taluka || 
      !district || !accountNumber || !utrNumber) {
    throw new ApiError(400, "Missing required fields");
  }

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new ApiError(400, "Invalid email format");
  }
  if (!/^\d{10}$/.test(whatsappNumber)) {
    throw new ApiError(400, "Invalid WhatsApp number. Must be 10 digits");
  }
  if (paymentOption && paymentOption !== 'UPI') {
    throw new ApiError(400, "Only UPI payment is supported currently");
  }
  
  const receiptFiles = (req.files && (req.files.paymentReceipt || [])) || [];
  if (receiptFiles.length === 0) {
    throw new ApiError(400, "Payment receipt image is required");
  }
  const allowedImageTypes = ['image/jpeg','image/jpg','image/png'];
  if (!allowedImageTypes.includes(receiptFiles[0].mimetype)) {
    throw new ApiError(400, 'Payment receipt must be a JPG or PNG image');
  }
  
  // CHANGED: Use local storage
  const uploadedFiles = await processUploadedFiles(receiptFiles, 'unverified');

  const receiptUpload = uploadedFiles.find(f => f.originalName === receiptFiles[0].originalname) || uploadedFiles[0];
  if (receiptUpload) {
    receiptUpload.isPaymentReceipt = true;
  }
  
  const applicationId = generateApplicationId('LAND8A');
  const applicationData = {
    applicationId,
    applicantId: req.user._id,
    documentType: 'land_record_8a',
    uploadedFiles,
    paymentDetails: {
      amount: 15,
      paymentStatus: 'completed',
      utrNumber,
      receiptUrl: receiptUpload?.filePath || receiptUpload?.s3Key || ''
    }
  };
  
  const formData = {
    ownersName, village, whatsappNumber, email,
    taluka, district, accountNumber, utrNumber, paymentOption: 'UPI'
  };
  
  const application = await Application.createWithFormData(applicationData, formData);
  
  await createNotification(
    req.user._id, application._id, 'application_submitted',
    '8A Land Record Application Submitted',
    `Your application for 8A land record digital signature has been submitted successfully.`
  );
  await notifyAdminNewApplication(application, req.user.fullName);
  
  return res.status(201).json(
    new ApiResponse(201, application, "8A land record application submitted successfully")
  );
});

// ============================================
// NO OUTSTANDING DEBTS
// ============================================
const submitNoOutstandingDebtsApplication = asyncHandler(async (req, res) => {
  const { 
    financialYear, propertyOwnerName, aadhaarCardNumber, whatsappNumber, email,
    villageName, wardNo, streetNameNumber, propertyNumber,
    applicantFullNameEnglish, applicantAadhaarNumber, utrNumber, paymentOption
  } = req.body;
  
  if (!financialYear || !propertyOwnerName || !aadhaarCardNumber || !whatsappNumber || 
      !villageName || !wardNo || !streetNameNumber || !propertyNumber || 
      !applicantFullNameEnglish || !applicantAadhaarNumber || !utrNumber) {
    throw new ApiError(400, "Missing required fields");
  }

  if (!/^\d{12}$/.test(aadhaarCardNumber)) {
    throw new ApiError(400, "Property owner's Aadhaar must be 12 digits");
  }
  if (!/^\d{12}$/.test(applicantAadhaarNumber)) {
    throw new ApiError(400, "Applicant's Aadhaar must be 12 digits");
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new ApiError(400, "Invalid email format");
  }
  if (!/^\d{10}$/.test(whatsappNumber)) {
    throw new ApiError(400, "Invalid WhatsApp number. Must be 10 digits");
  }
  if (paymentOption && paymentOption !== 'UPI') {
    throw new ApiError(400, "Only UPI payment is supported currently");
  }
  
  const receiptFiles = (req.files && (req.files.paymentReceipt || [])) || [];
  if (receiptFiles.length === 0) {
    throw new ApiError(400, "Payment receipt image is required");
  }
  const allowedImageTypes = ['image/jpeg','image/jpg','image/png'];
  if (!allowedImageTypes.includes(receiptFiles[0].mimetype)) {
    throw new ApiError(400, 'Payment receipt must be a JPG or PNG image');
  }
  
  // CHANGED: Use local storage
  const uploadedFiles = await processUploadedFiles(receiptFiles, 'unverified');

  const receiptUpload = uploadedFiles.find(f => f.originalName === receiptFiles[0].originalname) || uploadedFiles[0];
  if (receiptUpload) {
    receiptUpload.isPaymentReceipt = true;
  }
  
  const applicationId = generateApplicationId('NODEBTS');
  const applicationData = {
    applicationId,
    applicantId: req.user._id,
    documentType: 'no_outstanding_debts',
    uploadedFiles,
    paymentDetails: {
      amount: 20,
      paymentStatus: 'completed',
      utrNumber,
      receiptUrl: receiptUpload?.filePath || receiptUpload?.s3Key || ''
    }
  };
  
  const formData = {
    financialYear, propertyOwnerName, aadhaarCardNumber, whatsappNumber, email,
    villageName, wardNo, streetNameNumber, propertyNumber,
    applicantFullNameEnglish, applicantAadhaarNumber, utrNumber, paymentOption: 'UPI'
  };
  
  const application = await Application.createWithFormData(applicationData, formData);
  
  await createNotification(
    req.user._id, application._id, 'application_submitted',
    'No Outstanding Debts Certificate Application Submitted',
    `Your application for certificate of no outstanding debts has been submitted successfully.`
  );
  await notifyAdminNewApplication(application, req.user.fullName);
  
  return res.status(201).json(
    new ApiResponse(201, application, "No outstanding debts certificate application submitted successfully")
  );
});

// ============================================
// TAXATION
// ============================================
const submitTaxationApplication = asyncHandler(async (req, res) => {
  const { 
    financialYear, applicantName, mobileNumber, email, taxPayerNumber,
    address, groupName, groupType, oldTaxNumber, newTaxNumber, utrNumber
  } = req.body;
  
  if (!financialYear || !applicantName || !mobileNumber || !taxPayerNumber || 
      !address || !utrNumber) {
    throw new ApiError(400, "Missing required fields");
  }

  if (!/^\d{10}$/.test(mobileNumber)) {
    throw new ApiError(400, "Invalid mobile number. Must be 10 digits");
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new ApiError(400, "Invalid email format");
  }

  const receiptFiles = (req.files && (req.files.paymentReceipt || [])) || [];
  if (receiptFiles.length === 0) {
    throw new ApiError(400, "Payment receipt image is required");
  }
  const allowedImageTypes = ['image/jpeg','image/jpg','image/png'];
  if (!allowedImageTypes.includes(receiptFiles[0].mimetype)) {
    throw new ApiError(400, 'Payment receipt must be a JPG or PNG image');
  }
  if (receiptFiles[0].size > 5 * 1024 * 1024) {
    throw new ApiError(400, 'Payment receipt must be less than 5MB');
  }

  // CHANGED: Use local storage
  const documentFiles = req.files && req.files.documents ? req.files.documents : [];
  if (documentFiles.length > 5) {
    throw new ApiError(400, 'Maximum 5 additional documents allowed');
  }
  const allFiles = [...receiptFiles, ...documentFiles];
  const uploadedFiles = await processUploadedFiles(allFiles, 'unverified');

  const receiptUpload = uploadedFiles.find(f => f.originalName === receiptFiles[0].originalname) || uploadedFiles[0];
  if (receiptUpload) {
    receiptUpload.isPaymentReceipt = true;
  }

  const applicationId = generateApplicationId('TAX');
  const applicationData = {
    applicationId,
    applicantId: req.user._id,
    documentType: 'taxation',
    uploadedFiles,
    paymentDetails: {
      amount: 20,
      paymentStatus: 'completed',
      utrNumber,
      receiptUrl: receiptUpload?.filePath || receiptUpload?.s3Key || ''
    }
  };

  const formData = {
    financialYear, applicantName, mobileNumber, email, taxPayerNumber,
    address, groupName, groupType, oldTaxNumber, newTaxNumber, utrNumber
  };

  const application = await Application.createWithFormData(applicationData, formData);

  await createNotification(
    req.user._id, application._id, 'application_submitted',
    'Taxation Application Submitted',
    `Your taxation application has been submitted successfully for ${applicantName}.`
  );
  await notifyAdminNewApplication(application, req.user.fullName);

  return res.status(201).json(
    new ApiResponse(201, application, "Taxation application submitted successfully")
  );
});

// ============================================
// DIGITALLY SIGNED 7/12
// ============================================
const submitDigitalSigned712Application = asyncHandler(async (req, res) => {
  const { 
    ownersName, village, whatsappNumber, email,
    taluka, district, surveyNumber, utrNumber, paymentOption
  } = req.body;
  
  if (!ownersName || !village || !whatsappNumber || !taluka || 
      !district || !surveyNumber || !utrNumber) {
    throw new ApiError(400, "Missing required fields");
  }

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new ApiError(400, "Invalid email format");
  }
  if (!/^\d{10}$/.test(whatsappNumber)) {
    throw new ApiError(400, "Invalid WhatsApp number. Must be 10 digits");
  }
  if (paymentOption && paymentOption !== 'UPI') {
    throw new ApiError(400, "Only UPI payment is supported currently");
  }
  
  const receiptFiles = (req.files && (req.files.paymentReceipt || [])) || [];
  if (receiptFiles.length === 0) {
    throw new ApiError(400, "Payment receipt image is required");
  }
  const allowedImageTypes = ['image/jpeg','image/jpg','image/png'];
  if (!allowedImageTypes.includes(receiptFiles[0].mimetype)) {
    throw new ApiError(400, 'Payment receipt must be a JPG or PNG image');
  }
  
  // CHANGED: Use local storage
  const uploadedFiles = await processUploadedFiles(receiptFiles, 'unverified');

  const receiptUpload = uploadedFiles.find(f => f.originalName === receiptFiles[0].originalname) || uploadedFiles[0];
  if (receiptUpload) {
    receiptUpload.isPaymentReceipt = true;
  }
  
  const applicationId = generateApplicationId('SIGN712');
  const applicationData = {
    applicationId,
    applicantId: req.user._id,
    documentType: 'digital_signed_712',
    uploadedFiles,
    paymentDetails: {
      amount: 15,
      paymentStatus: 'completed',
      utrNumber,
      receiptUrl: receiptUpload?.filePath || receiptUpload?.s3Key || ''
    }
  };
  
  const formData = {
    ownersName, village, whatsappNumber, email,
    taluka, district, surveyNumber, utrNumber, paymentOption: 'UPI'
  };
  
  const application = await Application.createWithFormData(applicationData, formData);
  
  await createNotification(
    req.user._id, application._id, 'application_submitted',
    'Digitally Signed 7/12 Application Submitted',
    `Your application for digitally signed 7/12 has been submitted successfully.`
  );
  await notifyAdminNewApplication(application, req.user.fullName);
  
  return res.status(201).json(
    new ApiResponse(201, application, "Digitally signed 7/12 application submitted successfully")
  );
});

// ============================================
// HOUSING ASSESSMENT 8 (NEWLY ADDED)
// ============================================
const submitHousingAssessment8Application = asyncHandler(async (req, res) => {
  const { 
    financialYear, applicantName, whatsappNumber, email, utrNumber,
    propertyNo, descriptionNo, propertyName, occupantName,
    lengthInFeet, heightInFeet, totalAreaSqFt
  } = req.body;
  
  // Basic validations
  if (!financialYear || !applicantName || !whatsappNumber || !utrNumber || 
      !propertyNo || !propertyName || !occupantName || !lengthInFeet || 
      !heightInFeet || !totalAreaSqFt) {
    throw new ApiError(400, "Missing required fields");
  }

  // Validate whatsapp number (10 digits)
  if (!/^\d{10}$/.test(whatsappNumber)) {
    throw new ApiError(400, "Invalid WhatsApp number. Must be 10 digits");
  }

  // Validate email if provided
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new ApiError(400, "Invalid email format");
  }

  // Validate numeric fields
  if (isNaN(lengthInFeet) || isNaN(heightInFeet) || isNaN(totalAreaSqFt)) {
    throw new ApiError(400, "Length, height, and total area must be valid numbers");
  }

  // Require payment receipt image
  const receiptFiles = (req.files && (req.files.paymentReceipt || [])) || [];
  if (receiptFiles.length === 0) {
    throw new ApiError(400, "Payment receipt image is required");
  }

  // Enforce images-only for receipt
  const allowedImageTypes = ['image/jpeg','image/jpg','image/png'];
  if (!allowedImageTypes.includes(receiptFiles[0].mimetype)) {
    throw new ApiError(400, 'Payment receipt must be a JPG or PNG image');
  }

  // CHANGED: Use local storage processUploadedFiles
  const uploadedFiles = await processUploadedFiles(receiptFiles, 'unverified');

  // Mark the receipt file for easy identification
  const receiptUpload = uploadedFiles.find(f => f.originalName === receiptFiles[0].originalname) || uploadedFiles[0];
  if (receiptUpload) {
    receiptUpload.isPaymentReceipt = true;
  }

  // Create application with unique ID
  const applicationId = generateApplicationId('HOUSE8');

  // Prepare application data
  const applicationData = {
    applicationId,
    applicantId: req.user._id,
    documentType: 'housing_assessment_8',
    uploadedFiles,
    paymentDetails: {
      amount: 20,
      paymentStatus: 'completed',
      utrNumber,
      receiptUrl: receiptUpload?.filePath || receiptUpload?.s3Key || ''
    }
  };

  // Prepare form data
  const formData = {
    financialYear, applicantName, whatsappNumber, email, utrNumber,
    propertyNo, descriptionNo, propertyName, occupantName,
    lengthInFeet: parseFloat(lengthInFeet),
    heightInFeet: parseFloat(heightInFeet),
    totalAreaSqFt: parseFloat(totalAreaSqFt)
  };

  // Create application with form data using the static method
  const application = await Application.createWithFormData(applicationData, formData);

  // Create notification for user
  await createNotification(
    req.user._id, application._id, 'application_submitted',
    'Housing Assessment 8 Application Submitted',
    `Your housing assessment 8 application has been submitted successfully.`
  );

  // Notify admin about new application
  await notifyAdminNewApplication(application, req.user.fullName);

  return res.status(201).json(
    new ApiResponse(201, application, "Housing assessment 8 application submitted successfully")
  );
});

// ============================================
// BPL CERTIFICATE (NEWLY ADDED)
// ============================================
const submitBPLCertificateApplication = asyncHandler(async (req, res) => {
  const { 
    financialYear, applicantName, aadhaarNumber, address, taluka,
    district, whatsappNumber, email, utrNumber,
    bplYear, bplListSerialNo
  } = req.body;
  
  // Basic validations
  if (!financialYear || !applicantName || !aadhaarNumber || !address || 
      !taluka || !district || !whatsappNumber || !utrNumber || 
      !bplYear || !bplListSerialNo) {
    throw new ApiError(400, "Missing required fields");
  }

  // Validate Aadhaar number
  if (!/^\d{12}$/.test(aadhaarNumber)) {
    throw new ApiError(400, "Aadhaar number must be 12 digits");
  }

  // Validate whatsapp number (10 digits)
  if (!/^\d{10}$/.test(whatsappNumber)) {
    throw new ApiError(400, "Invalid WhatsApp number. Must be 10 digits");
  }

  // Validate email if provided
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new ApiError(400, "Invalid email format");
  }

  // Require payment receipt image
  const receiptFiles = (req.files && (req.files.paymentReceipt || [])) || [];
  if (receiptFiles.length === 0) {
    throw new ApiError(400, "Payment receipt image is required");
  }

  // Enforce images-only for receipt
  const allowedImageTypes = ['image/jpeg','image/jpg','image/png'];
  if (!allowedImageTypes.includes(receiptFiles[0].mimetype)) {
    throw new ApiError(400, 'Payment receipt must be a JPG or PNG image');
  }

  // CHANGED: Use local storage processUploadedFiles
  const uploadedFiles = await processUploadedFiles(receiptFiles, 'unverified');

  // Mark the receipt file for easy identification
  const receiptUpload = uploadedFiles.find(f => f.originalName === receiptFiles[0].originalname) || uploadedFiles[0];
  if (receiptUpload) {
    receiptUpload.isPaymentReceipt = true;
  }

  // Create application with unique ID
  const applicationId = generateApplicationId('BPL');

  // Prepare application data
  const applicationData = {
    applicationId,
    applicantId: req.user._id,
    documentType: 'bpl_certificate',
    uploadedFiles,
    paymentDetails: {
      amount: 20,
      paymentStatus: 'completed',
      utrNumber,
      receiptUrl: receiptUpload?.filePath || receiptUpload?.s3Key || ''
    }
  };

  // Prepare form data
  const formData = {
    financialYear, applicantName, aadhaarNumber, address, taluka,
    district, whatsappNumber, email, utrNumber,
    bplYear, bplListSerialNo
  };

  // Create application with form data using the static method
  const application = await Application.createWithFormData(applicationData, formData);

  // Create notification for user
  await createNotification(
    req.user._id, application._id, 'application_submitted',
    'BPL Certificate Application Submitted',
    `Your BPL certificate application has been submitted successfully.`
  );

  // Notify admin about new application
  await notifyAdminNewApplication(application, req.user.fullName);

  return res.status(201).json(
    new ApiResponse(201, application, "BPL certificate application submitted successfully")
  );
});

// ============================================
// NIRADHAR CERTIFICATE (NEWLY ADDED)
// ============================================
const submitNiradharCertificateApplication = asyncHandler(async (req, res) => {
  const { 
    financialYear, applicantName, aadhaarNumber, whatsappNumber,
    email, utrNumber, grampanchayatName, taluka, district
  } = req.body;
  
  // Basic validations
  if (!financialYear || !applicantName || !aadhaarNumber || !whatsappNumber || 
      !utrNumber || !grampanchayatName || !taluka || !district) {
    throw new ApiError(400, "Missing required fields");
  }

  // Validate Aadhaar number
  if (!/^\d{12}$/.test(aadhaarNumber)) {
    throw new ApiError(400, "Aadhaar number must be 12 digits");
  }

  // Validate whatsapp number (10 digits)
  if (!/^\d{10}$/.test(whatsappNumber)) {
    throw new ApiError(400, "Invalid WhatsApp number. Must be 10 digits");
  }

  // Validate email if provided
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new ApiError(400, "Invalid email format");
  }

  // Require payment receipt image
  const receiptFiles = (req.files && (req.files.paymentReceipt || [])) || [];
  if (receiptFiles.length === 0) {
    throw new ApiError(400, "Payment receipt image is required");
  }

  // Enforce images-only for receipt
  const allowedImageTypes = ['image/jpeg','image/jpg','image/png'];
  if (!allowedImageTypes.includes(receiptFiles[0].mimetype)) {
    throw new ApiError(400, 'Payment receipt must be a JPG or PNG image');
  }

  // CHANGED: Use local storage processUploadedFiles
  const uploadedFiles = await processUploadedFiles(receiptFiles, 'unverified');

  // Mark the receipt file for easy identification
  const receiptUpload = uploadedFiles.find(f => f.originalName === receiptFiles[0].originalname) || uploadedFiles[0];
  if (receiptUpload) {
    receiptUpload.isPaymentReceipt = true;
  }

  // Create application with unique ID
  const applicationId = generateApplicationId('NIRADHAR');

  // Prepare application data
  const applicationData = {
    applicationId,
    applicantId: req.user._id,
    documentType: 'niradhar_certificate',
    uploadedFiles,
    paymentDetails: {
      amount: 20,
      paymentStatus: 'completed',
      utrNumber,
      receiptUrl: receiptUpload?.filePath || receiptUpload?.s3Key || ''
    }
  };

  // Prepare form data
  const formData = {
    financialYear, applicantName, aadhaarNumber, whatsappNumber,
    email, utrNumber, grampanchayatName, taluka, district
  };

  // Create application with form data using the static method
  const application = await Application.createWithFormData(applicationData, formData);

  // Create notification for user
  await createNotification(
    req.user._id, application._id, 'application_submitted',
    'Niradhar Certificate Application Submitted',
    `Your Niradhar certificate application has been submitted successfully.`
  );

  // Notify admin about new application
  await notifyAdminNewApplication(application, req.user.fullName);

  return res.status(201).json(
    new ApiResponse(201, application, "Niradhar certificate application submitted successfully")
  );
});

// ============================================
// RETRIEVAL FUNCTIONS
// ============================================
const getUserApplications = asyncHandler(async (req, res) => {
  const userId = req.params.userId;

  if (!mongoose.isValidObjectId(userId)) {
    throw new ApiError(400, "Invalid user ID");
  }

  const applications = await Application.find({ applicantId: userId });

  return res.status(200).json(
    new ApiResponse(200, applications, "User applications retrieved successfully")
  );
});

// ============================================
// ADMIN FUNCTIONS
// ============================================
const reviewApplication = asyncHandler(async (req, res) => {
  const { status, adminRemarks } = req.body;
  const { applicationId } = req.params;

  if (!applicationId) {
    throw new ApiError(400, "Application ID is required");
  }
  if (!status || (status !== 'approved' && status !== 'rejected')) {
    throw new ApiError(400, "Invalid status value");
  }

  const application = await Application.findOne({
    $or: [
      { _id: mongoose.isValidObjectId(applicationId) ? applicationId : null },
      { applicationId }
    ]
  });

  if (!application) {
    throw new ApiError(404, "Application not found");
  }
  if (application.status !== 'pending') {
    throw new ApiError(400, "Application is already reviewed");
  }

  application.status = status;
  application.adminRemarks = adminRemarks;
  application.reviewedAt = new Date();
  application.reviewedBy = req.user._id;
  await application.save();

  // CHANGED: Move files in local storage instead of S3
  if (status === 'approved' && application.uploadedFiles?.length > 0) {
    try {
      for (let i = 0; i < application.uploadedFiles.length; i++) {
        const file = application.uploadedFiles[i];
        if (file.s3Key?.startsWith('unverified/') || file.fileName?.startsWith('unverified/')) {
          const currentKey = file.s3Key || file.fileName;
          const updatedFile = await moveFileToFolder(currentKey, 'verified');
          await application.updateFileLocation(i, updatedFile.newKey, 'verified');
        }
      }
    } catch (error) {
      console.error('Error moving files:', error);
    }
  }

  const applicant = await User.findById(application.applicantId);
  if (applicant) {
    await notifyUserStatusUpdate(application, applicant);
  }

  await Notification.findOneAndUpdate(
    { applicationId: application._id },
    {
      type: status === 'approved' ? 'application_approved' : 'application_rejected',
      title: status === 'approved' ? 'Application Approved' : 'Application Rejected',
      message: status === 'approved' 
        ? `Your ${application.documentType.replace('_', ' ')} application has been approved.` 
        : `Your ${application.documentType.replace('_', ' ')} application has been rejected. Reason: ${adminRemarks}`,
      isRead: false,
      emailSent: false,
      updatedAt: new Date()
    },
    { new: true }
  );

  return res.status(200).json(
    new ApiResponse(200, { application }, `Application ${status} successfully`)
  );
});

// Upload certificate
const uploadCertificate = asyncHandler(async (req, res) => {
  const { applicationId } = req.params;

  if (!applicationId) {
    throw new ApiError(400, "Application ID is required");
  }

  // CHANGED: Upload to local storage/certificate folder
  const uploadedFiles = await processUploadedFiles([req.file], 'certificate');
  
  if (!uploadedFiles || uploadedFiles.length === 0) {
    throw new ApiError(400, "Failed to process certificate file");
  }

  const application = await Application.findOne({
    $or: [
      { _id: mongoose.isValidObjectId(applicationId) ? applicationId : null },
      { applicationId }
    ]
  });

  if (!application) {
    throw new ApiError(404, "Application not found");
  }
  if (application.status !== "approved") {
    throw new ApiError(400, "Application must be approved to upload certificate");
  }

  const uploadedFile = uploadedFiles[0];

  application.generatedCertificate = {
    fileName: uploadedFile.fileName,
    filePath: uploadedFile.filePath,
    s3Key: uploadedFile.s3Key,
    folder: 'certificate',
    contentType: uploadedFile.contentType,
    fileSize: uploadedFile.fileSize,
    generatedAt: new Date(),
    downloadCount: 0
  };

  application.status = "certificate_generated";
  await application.save();

  await Notification.findOneAndUpdate(
    { applicationId: application._id },
    {
      type: 'Certificate Generated',
      title: 'Application Approved and Certificate Generated',
      message: `Your ${application.documentType.replace('_', ' ')} application has been approved and certificate has been generated.`,
      isRead: false,
      emailSent: false,
      updatedAt: new Date()
    },
    { new: true }
  );
  
  const applicant = await User.findById(application.applicantId);
  if (applicant) {
    await notifyUserStatusUpdate(application, applicant);
  }
  
  return res.status(200).json(
    new ApiResponse(200, { application }, "Certificate uploaded successfully")
  );
});

const getApplicationsByStatus = asyncHandler(async (req, res) => {
  if (req.user.role !== 'admin') {
    throw new ApiError(403, "Unauthorized access");
  }
  
  const { status } = req.query;
  const filter = {};
  
  if (status && ['pending', 'approved', 'certificate_generated', 'rejected', 'completed'].includes(status)) {
    filter.status = status;
  }
  
  const applications = await Application.find(filter)
    .sort({ createdAt: -1 })
    .populate('applicantId', 'fullName');

  const applicationsData = applications.map(app => {
    const appData = app.toObject();
    return {
      ...appData,
      uploadedFiles: appData.uploadedFiles || [],
      generatedCertificate: appData.generatedCertificate ? {
        fileName: appData.generatedCertificate.fileName,
        filePath: appData.generatedCertificate.filePath,
        s3Key: appData.generatedCertificate.s3Key,
        folder: appData.generatedCertificate.folder,
        contentType: appData.generatedCertificate.contentType,
        fileSize: appData.generatedCertificate.fileSize,
        generatedAt: appData.generatedCertificate.generatedAt,
        downloadCount: appData.generatedCertificate.downloadCount,
        lastDownloaded: appData.generatedCertificate.lastDownloaded
      } : null
    };
  });
  
  return res.status(200).json(
    new ApiResponse(200, applicationsData, "Applications retrieved successfully")
  );
});

const getAdminApplications = asyncHandler(async (req, res) => {
  if (req.user.role !== 'admin') {
    throw new ApiError(403, "Unauthorized access");
  }
  
  const applications = await Application.find({
    status: {
      $in: ['pending', 'approved', 'certificate_generated', 'rejected', 'completed']
    }
  }).sort({ createdAt: -1 });

  const applicationsData = applications.map(app => {
    const appData = app.toObject();
    return {
      ...appData,
      uploadedFiles: appData.uploadedFiles || [],
      generatedCertificate: appData.generatedCertificate ? {
        fileName: appData.generatedCertificate.fileName,
        filePath: appData.generatedCertificate.filePath,
        s3Key: appData.generatedCertificate.s3Key,
        folder: appData.generatedCertificate.folder,
        contentType: appData.generatedCertificate.contentType,
        fileSize: appData.generatedCertificate.fileSize,
        generatedAt: appData.generatedCertificate.generatedAt,
        downloadCount: appData.generatedCertificate.downloadCount,
        lastDownloaded: appData.generatedCertificate.lastDownloaded
      } : null
    };
  });

  return res.status(200).json(
    new ApiResponse(200, applicationsData, "Admin applications retrieved successfully")
  );
});

const getApplicationDetails = asyncHandler(async (req, res) => {
  const { applicationId } = req.params;
  
  const application = await Application.findOne({
    $or: [
      { _id: mongoose.isValidObjectId(applicationId) ? applicationId : null },
      { applicationId: applicationId }
    ]
  });

  if (!application) {
    throw new ApiError(404, "Application not found");
  }

  // Return raw application data
  // URLs are now permanent local URLs (no expiry needed)
  const responseData = {
    ...application.toObject(),
    uploadedFiles: application.uploadedFiles.map(file => file.toObject()),
    generatedCertificate: application.generatedCertificate ? application.generatedCertificate.toObject() : null
  };

  let formData = null;
  try {
    if (application.formDataRef) {
      const form = await application.getFormData();
      formData = form ? form.toObject() : null;
    }
  } catch (e) {
    formData = null;
  }

  return res.status(200).json(
    new ApiResponse(200, { application: responseData, formData }, "Application details retrieved successfully")
  );
});

// ============================================
// FILE ACCESS FUNCTIONS
// ============================================

// Download file - generates download URL
const downloadFile = asyncHandler(async (req, res) => {
  const { fileKey } = req.params;
  
  if (!fileKey) {
    throw new ApiError(400, "File key is required");
  }
  
  try {
    // CHANGED: Returns local download URL (derive from request if needed)
    const downloadUrl = await getFileDownloadUrl(fileKey, 3600, req);
    
    return res.status(200).json(
      new ApiResponse(200, { 
        downloadUrl, 
        fileKey,
        expiresIn: 'permanent', // Local URLs don't expire
        note: 'Local storage URLs are permanent'
      }, "Download URL generated successfully")
    );
  } catch (error) {
    console.error('Error generating download URL:', error);
    throw new ApiError(500, 'Failed to generate download URL');
  }
});

// Get file details
const getFileDetails = asyncHandler(async (req, res) => {
  const { applicationId, fileIndex } = req.params;
  
  if (!applicationId) {
    throw new ApiError(400, "Application ID is required");
  }
  
  const application = await Application.findOne({ applicationId });
  
  if (!application) {
    throw new ApiError(404, "Application not found");
  }
  
  if (req.user.role !== 'admin' && application.applicantId.toString() !== req.user._id.toString()) {
    throw new ApiError(403, "You are not authorized to view this application's files");
  }
  
  const fileIdx = parseInt(fileIndex);
  if (isNaN(fileIdx) || fileIdx < 0 || fileIdx >= application.uploadedFiles.length) {
    throw new ApiError(400, "Invalid file index");
  }
  
  const file = application.uploadedFiles[fileIdx];
  
  // CHANGED: Generate local URL
  let downloadUrl = null;
  if (file.s3Key) {
    try {
      downloadUrl = await getFileDownloadUrl(file.s3Key, 3600, req);
    } catch (error) {
      console.error('Error generating download URL:', error);
    }
  }
  
  return res.status(200).json(
    new ApiResponse(200, { 
      file: {
        ...file.toObject(),
        downloadUrl,
        note: 'Local storage URL (permanent)'
      }
    }, "File details retrieved successfully")
  );
});

// Get file URLs
const getFileUrls = asyncHandler(async (req, res) => {
  const { applicationId } = req.query;

  // Single certificate URL for specific application
  if (applicationId) {
    const application = await Application.findOne({
      $or: [
        { _id: mongoose.isValidObjectId(applicationId) ? applicationId : null },
        { applicationId }
      ]
    });

    if (!application) {
      throw new ApiError(404, "Application not found");
    }

    if (
      req.user.role !== 'admin' &&
      application.applicantId.toString() !== req.user._id.toString()
    ) {
      throw new ApiError(403, "Unauthorized access");
    }

    if (!application.generatedCertificate?.s3Key && !application.generatedCertificate?.filePath) {
      throw new ApiError(404, "Certificate not available yet");
    }

    try {
      // CHANGED: Returns local URL
      const url = await getSecureFileUrl(
        application.generatedCertificate.s3Key || application.generatedCertificate.filePath
      );
      
      return res.status(200).json(
        new ApiResponse(200, { url }, "Certificate URL generated successfully")
      );
    } catch (error) {
      console.error('Error generating certificate URL:', error);
      if (error.message.includes('File not found') || error.message.includes('NoSuchKey')) {
        throw new ApiError(404, "Certificate file not found in storage");
      }
      throw new ApiError(500, "Failed to generate certificate URL");
    }
  }

  // Get all user's file URLs
  const applications = await Application.find({ applicantId: req.user._id });

  let allUrls = [];
  for (const application of applications) {
    // CHANGED: Now returns local URLs
    const urls = await application.getSignedUrls();
    allUrls = [...allUrls, ...urls];
  }

  return res.status(200).json(
    new ApiResponse(200, allUrls, "File URLs generated successfully")
  );
});

// Generate signed URL for specific file
const generateFileSignedUrl = asyncHandler(async (req, res) => {
  const { applicationId, fileId, fileType } = req.params;

  if (!applicationId) {
    throw new ApiError(400, "Application ID is required");
  }

  const application = await Application.findOne({
    $or: [
      { _id: mongoose.isValidObjectId(applicationId) ? applicationId : null },
      { applicationId }
    ]
  });

  if (!application) {
    throw new ApiError(404, "Application not found");
  }

  if (
    req.user.role !== 'admin' &&
    application.applicantId.toString() !== req.user._id.toString()
  ) {
    throw new ApiError(403, "Unauthorized access");
  }

  let filePath;
  let fileName;

  const detectedType = fileType || (req.path.includes('/certificate/') ? 'certificate' : (req.path.includes('/receipt/') ? 'receipt' : undefined));

  if (detectedType === 'certificate') {
    if (!application.generatedCertificate?.filePath) {
      throw new ApiError(404, "Certificate not found or not yet generated");
    }
    filePath = application.generatedCertificate.filePath;
    fileName = application.generatedCertificate.fileName;
  } else if (detectedType === 'receipt') {
    const receiptUrl = application.paymentDetails?.receiptUrl;
    if (!receiptUrl) {
      throw new ApiError(404, "Payment receipt not found");
    }
    filePath = receiptUrl;
    fileName = 'payment-receipt';
  } else {
    const file = application.uploadedFiles.find(f => f._id.toString() === fileId);
    if (!file) {
      throw new ApiError(404, "File not found");
    }
    if (!file.filePath) {
      throw new ApiError(404, "File path not available");
    }
    filePath = file.filePath;
    fileName = file.originalName;
  }

  try {
    // CHANGED: Returns local URL
    const signedUrl = await getSecureFileUrl(filePath);
    
    return res.status(200).json(
      new ApiResponse(200, { 
        url: signedUrl,
        fileName: fileName,
        expiresIn: 'permanent' // Local URLs don't expire
      }, "Signed URL generated successfully")
    );
  } catch (error) {
    console.error('Error generating signed URL:', error);
    if (error.message.includes('File not found') || error.message.includes('NoSuchKey')) {
      throw new ApiError(404, "File not found in storage");
    }
    throw new ApiError(500, "Failed to generate signed URL");
  }
});

// Generate payment receipt signed URL
const generatePaymentReceiptSignedUrl = asyncHandler(async (req, res) => {
  const { applicationId } = req.params;

  if (!applicationId) {
    throw new ApiError(400, "Application ID is required");
  }

  const application = await Application.findOne({
    $or: [
      { _id: mongoose.isValidObjectId(applicationId) ? applicationId : null },
      { applicationId }
    ]
  });

  if (!application) {
    throw new ApiError(404, "Application not found");
  }

  if (
    req.user.role !== 'admin' &&
    application.applicantId.toString() !== req.user._id.toString()
  ) {
    throw new ApiError(403, "Unauthorized access");
  }

  if (!application.paymentDetails?.receiptUrl) {
    throw new ApiError(404, "Payment receipt not available yet");
  }

  try {
    // CHANGED: Returns local URL
    const url = await getSecureFileUrl(application.paymentDetails.receiptUrl);
    
    return res.status(200).json(
      new ApiResponse(200, { url }, "Payment receipt URL generated successfully")
    );
  } catch (error) {
    console.error('Error generating payment receipt URL:', error);
    if (error.message.includes('File not found') || error.message.includes('NoSuchKey')) {
      throw new ApiError(404, "Payment receipt file not found in storage");
    }
    throw new ApiError(500, "Failed to generate payment receipt URL");
  }
});

// ============================================
// EXPORTS
// ============================================
export {
  // Application submission
  submitBirthCertificateApplication,
  submitDeathCertificateApplication,
  submitMarriageCertificateApplication,
  submitLandRecord8AApplication,
  submitNoOutstandingDebtsApplication,
  submitTaxationApplication,
  submitDigitalSigned712Application,
  // --- ADDED ---
  submitHousingAssessment8Application,
  submitBPLCertificateApplication,
  submitNiradharCertificateApplication,
  // --- END ADDED ---
  
  // Application retrieval
  getUserApplications,
  getApplicationDetails,
  getAdminApplications,
  getApplicationsByStatus,
  
  // Admin functions
  reviewApplication,
  uploadCertificate,
  
  // File access
  downloadFile,
  getFileDetails,
  getFileUrls,
  generateFileSignedUrl,
  generatePaymentReceiptSignedUrl
};