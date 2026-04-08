import React, { useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Application } from '../services/applicationService';
import { format } from 'date-fns';
import ApplicationModal from './ApplicationModal';

interface ApplicationCardProps {
  application: Application;
}

const ApplicationCard: React.FC<ApplicationCardProps> = ({ application }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: application._id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  // Get styling based on the card's actual status
  const getStatusStyles = (status: string) => {
    switch (status) {
      case 'Applied':
        return {
          bg: 'bg-blue-50',
          border: 'border-l-blue-500',
          badge: 'bg-blue-100 text-blue-800',
          icon: '📤'
        };
      case 'Phone Screen':
        return {
          bg: 'bg-yellow-50',
          border: 'border-l-yellow-500',
          badge: 'bg-yellow-100 text-yellow-800',
          icon: '📞'
        };
      case 'Interview':
        return {
          bg: 'bg-purple-50',
          border: 'border-l-purple-500',
          badge: 'bg-purple-100 text-purple-800',
          icon: '👥'
        };
      case 'Offer':
        return {
          bg: 'bg-green-50',
          border: 'border-l-green-500',
          badge: 'bg-green-100 text-green-800',
          icon: '🎉'
        };
      case 'Rejected':
        return {
          bg: 'bg-red-50',
          border: 'border-l-red-500',
          badge: 'bg-red-100 text-red-800',
          icon: '❌'
        };
      default:
        return {
          bg: 'bg-gray-50',
          border: 'border-l-gray-500',
          badge: 'bg-gray-100 text-gray-800',
          icon: '📋'
        };
    }
  };

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'MMM d, yyyy');
    } catch {
      return 'Invalid date';
    }
  };

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsModalOpen(true);
  };

  const statusStyles = getStatusStyles(application.status);

  return (
    <>
      <div
        ref={setNodeRef}
        style={style}
        {...attributes}
        {...listeners}
        onClick={handleClick}
        className={`
          ${statusStyles.bg} rounded-lg shadow-sm p-4 cursor-pointer 
          transition-all duration-200 hover:shadow-md 
          border-l-4 ${statusStyles.border}
        `}
      >
        {/* Company and Status */}
        <div className="flex justify-between items-start mb-3">
          <div className="flex-1">
            <h4 className="font-bold text-gray-900 text-lg">{application.company}</h4>
            <p className="text-sm text-gray-600 mt-0.5">{application.role}</p>
          </div>
          <div className={`text-xs px-2 py-1 rounded-full ${statusStyles.badge} flex items-center gap-1 font-medium`}>
            <span>{statusStyles.icon}</span>
            <span>{application.status}</span>
          </div>
        </div>
        
        {/* Location and Salary */}
        <div className="space-y-1 mb-3">
          {application.location && (
            <div className="flex items-center text-xs text-gray-600">
              <span className="mr-1">📍</span>
              <span>{application.location}</span>
            </div>
          )}
          {application.salaryRange && (
            <div className="flex items-center text-xs text-gray-600">
              <span className="mr-1">💰</span>
              <span>{application.salaryRange}</span>
            </div>
          )}
        </div>
        
        {/* Footer with date */}
        <div className="flex justify-between items-center pt-2 border-t border-gray-200">
          <div className="flex items-center text-xs text-gray-500">
            <span className="mr-1">📅</span>
            <span>Applied: {formatDate(application.dateApplied)}</span>
          </div>
          <div className="text-gray-400 text-xs">
            ✨ Click to edit
          </div>
        </div>
      </div>

      <ApplicationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        application={application}
        mode="view"
      />
    </>
  );
};

export default ApplicationCard;