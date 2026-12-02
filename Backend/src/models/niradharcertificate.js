import mongoose from "mongoose";

const niradharCertificateSchema = new mongoose.Schema({
  applicationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Application',
    required: true,
    unique: true
  },
  financialYear: { type: String, required: true },
  applicantName: { type: String, required: true },
  aadhaarNumber: { type: String, required: true },
  whatsappNumber: { type: String, required: true },
  email: { type: String },
  utrNumber: { type: String, required: true },
  grampanchayatName: { type: String, required: true },
  taluka: { type: String, required: true },
  district: { type: String, required: true },
  paymentAmount: { type: Number, default: 20 }
}, {
  timestamps: true
});

export const NiradharCertificate = mongoose.model("NiradharCertificate", niradharCertificateSchema);