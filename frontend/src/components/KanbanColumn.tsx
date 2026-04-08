import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import type { Application } from '../services/applicationService';
import ApplicationCard from './ApplicationCard';

interface KanbanColumnProps {
  id: string;
  title: string;
  applications: Application[];
  color: string;
  icon: string;
}

const KanbanColumn: React.FC<KanbanColumnProps> = ({ 
  id, 
  title, 
  applications, 
  color, 
  icon 
}) => {
  const { setNodeRef, isOver } = useDroppable({ id });

  const getColumnStyles = () => {
    switch (id) {
      case 'Applied': return 'border-t-4 border-blue-500';
      case 'Phone Screen': return 'border-t-4 border-yellow-500';
      case 'Interview': return 'border-t-4 border-purple-500';
      case 'Offer': return 'border-t-4 border-green-500';
      case 'Rejected': return 'border-t-4 border-red-500';
      default: return 'border-t-4 border-gray-500';
    }
  };

  return (
    <div className={`
      bg-white rounded-xl shadow-md flex-shrink-0 min-w-[320px] max-w-[320px]
      transition-all duration-200 ${getColumnStyles()}
      hover:shadow-xl
    `}>
      {/* Column Header */}
      <div className={`${color} rounded-t-xl px-4 py-3`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="text-2xl">{icon}</span>
            <h3 className="font-bold text-white text-lg">{title}</h3>
          </div>
          <div className="bg-white bg-opacity-30 rounded-full px-2 py-1">
            <span className="text-white font-semibold text-sm">
              {applications.length}
            </span>
          </div>
        </div>
      </div>
      
      {/* Column Content (Droppable Area) */}
      <div 
        ref={setNodeRef} 
        className={`
          p-4 min-h-[500px] max-h-[calc(100vh-250px)] overflow-y-auto
          transition-all duration-200 custom-scrollbar
          ${isOver ? 'bg-blue-50 ring-2 ring-blue-300 ring-inset' : 'bg-gray-50'}
        `}
      >
        {applications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="text-5xl mb-3 opacity-30">📋</div>
            <p className="text-gray-400 text-sm">No applications yet</p>
            <p className="text-gray-300 text-xs mt-1">Drag cards here or add new</p>
          </div>
        ) : (
          <SortableContext 
            items={applications.map(app => app._id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-3">
              {applications.map((app) => (
                <ApplicationCard key={app._id} application={app} />
              ))}
            </div>
          </SortableContext>
        )}
      </div>
    </div>
  );
};

export default KanbanColumn;