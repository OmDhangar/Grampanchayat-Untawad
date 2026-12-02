import mongoose from "mongoose";

const digitalSigned712Schema = new mongoose.Schema({
  applicationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Application',
    required: true,
    unique: true
  },
  ownersName: { type: String, required: true },
  village: { type: String, required: true },
  whatsappNumber: { type: String, required: true },
  email: { type: String },
  taluka: { type: String, required: true },
  district: { type: String, required: true },
  surveyNumber: { type: String, required: true },
  utrNumber: { type: String, required: true },
  paymentOption: { type: String, default: 'UPI' },
  paymentAmount: { type: Number, default: 15 }
}, {
  timestamps: true
});

export const DigitalSigned712 = mongoose.model("DigitalSigned712", digitalSigned712Schema);