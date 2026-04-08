import { Request, Response } from 'express';
import { Application } from '../models/Application';

// Get all applications for the logged-in user
export const getApplications = async (req: Request, res: Response) => {
  try {
    const applications = await Application.find({ userId: req.user?.userId })
      .sort({ createdAt: -1 }); // Newest first
    res.json(applications);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching applications' });
  }
};

// Get single application by ID
export const getApplicationById = async (req: Request, res: Response) => {
  try {
    const application = await Application.findOne({
      _id: req.params.id,
      userId: req.user?.userId,
    });
    
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }
    
    res.json(application);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching application' });
  }
};

// Create new application
export const createApplication = async (req: Request, res: Response) => {
  try {
    const application = new Application({
      ...req.body,
      userId: req.user?.userId,
    });
    
    await application.save();
    res.status(201).json(application);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error creating application' });
  }
};

// Update application
export const updateApplication = async (req: Request, res: Response) => {
  try {
    const application = await Application.findOneAndUpdate(
      { _id: req.params.id, userId: req.user?.userId },
      req.body,
      { new: true, runValidators: true } // Return updated document
    );
    
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }
    
    res.json(application);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error updating application' });
  }
};

// Delete application
export const deleteApplication = async (req: Request, res: Response) => {
  try {
    const application = await Application.findOneAndDelete({
      _id: req.params.id,
      userId: req.user?.userId,
    });
    
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }
    
    res.json({ message: 'Application deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error deleting application' });
  }
};

// Update application status (for drag and drop)
export const updateStatus = async (req: Request, res: Response) => {
  try {
    const { status } = req.body;
    
    const application = await Application.findOneAndUpdate(
      { _id: req.params.id, userId: req.user?.userId },
      { status },
      { new: true }
    );
    
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }
    
    res.json(application);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error updating status' });
  }
};