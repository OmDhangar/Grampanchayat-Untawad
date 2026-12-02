import mongoose from "mongoose";

const housingAssessment8Schema = new mongoose.Schema({
  applicationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Application',
    required: true,
    unique: true
  },
  financialYear: { type: String, required: true },
  applicantName: { type: String, required: true },
  whatsappNumber: { type: String, required: true },
  email: { type: String },
  utrNumber: { type: String, required: true },
  propertyNo: { type: String, required: true },
  descriptionNo: { type: String },
  propertyName: { type: String, required: true },
  occupantName: { type: String, required: true },
  lengthInFeet: { type: Number, required: true },
  heightInFeet: { type: Number, required: true },
  totalAreaSqFt: { type: Number, required: true },
  paymentAmount: { type: Number, default: 20 }
}, {
  timestamps: true
});

export const HousingAssessment8 = mongoose.model("HousingAssessment8", housingAssessment8Schema);