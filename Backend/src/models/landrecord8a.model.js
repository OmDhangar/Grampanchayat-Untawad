import mongoose from "mongoose";

const landRecord8ASchema = new mongoose.Schema({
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
  accountNumber: { type: String, required: true },
  utrNumber: { type: String, required: true },
  paymentOption: { type: String, default: 'UPI' },
  paymentAmount: { type: Number, default: 15 }
}, {
  timestamps: true
});

export const LandRecord8A = mongoose.model("LandRecord8A", landRecord8ASchema);