import mongoose, { Document } from 'mongoose';

export interface IApplication extends Document {
  userId: mongoose.Types.ObjectId;
  company: string;
  role: string;
  status: 'Applied' | 'Phone Screen' | 'Interview' | 'Offer' | 'Rejected';
  dateApplied: Date;
  jdLink?: string;
  notes?: string;
  salaryRange?: string;
  location?: string;
  skills?: string[];
  createdAt: Date;
  updatedAt: Date;
}

const applicationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  company: {
    type: String,
    required: true,
    trim: true,
  },
  role: {
    type: String,
    required: true,
    trim: true,
  },
  status: {
    type: String,
    enum: ['Applied', 'Phone Screen', 'Interview', 'Offer', 'Rejected'],
    default: 'Applied',
  },
  dateApplied: {
    type: Date,
    default: Date.now,
  },
  jdLink: {
    type: String,
    trim: true,
  },
  notes: {
    type: String,
  },
  salaryRange: {
    type: String,
  },
  location: {
    type: String,
  },
  skills: [{
    type: String,
  }],
}, {
  timestamps: true, // Automatically adds createdAt and updatedAt
});

export const Application = mongoose.model<IApplication>('Application', applicationSchema);