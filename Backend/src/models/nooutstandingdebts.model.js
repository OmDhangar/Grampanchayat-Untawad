import mongoose from "mongoose";

const noOutstandingDebtsSchema = new mongoose.Schema({
  applicationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Application',
    required: true,
    unique: true
  },
  financialYear: { type: String, required: true },
  propertyOwnerName: { type: String, required: true },
  aadhaarCardNumber: { type: String, required: true },
  whatsappNumber: { type: String, required: true },
  email: { type: String },
  villageName: { type: String, required: true },
  wardNo: { type: String, required: true },
  streetNameNumber: { type: String, required: true },
  propertyNumber: { type: String, required: true },
  applicantFullNameEnglish: { type: String, required: true },
  applicantAadhaarNumber: { type: String, required: true },
  utrNumber: { type: String, required: true },
  paymentOption: { type: String, default: 'UPI' },
  paymentAmount: { type: Number, default: 20 }
}, {
  timestamps: true
});

export const NoOutstandingDebts = mongoose.model("NoOutstandingDebts", noOutstandingDebtsSchema);