import React, { useState } from 'react';
import {
  DndContext,
  type DragEndEvent,
  closestCorners,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { useApplications } from '../contexts/ApplicationContext';
import KanbanColumn from './KanbanColumn';
import ApplicationModal from './ApplicationModal';

const KanbanBoard: React.FC = () => {
  const { applications, updateStatus } = useApplications();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const columns = [
    { id: 'Applied', title: 'Applied', icon: '📤', color: 'bg-gradient-to-r from-blue-500 to-blue-600' },
    { id: 'Phone Screen', title: 'Phone Screen', icon: '📞', color: 'bg-gradient-to-r from-yellow-500 to-yellow-600' },
    { id: 'Interview', title: 'Interview', icon: '👥', color: 'bg-gradient-to-r from-purple-500 to-purple-600' },
    { id: 'Offer', title: 'Offer', icon: '🎉', color: 'bg-gradient-to-r from-green-500 to-green-600' },
    { id: 'Rejected', title: 'Rejected', icon: '❌', color: 'bg-gradient-to-r from-red-500 to-red-600' },
  ];

  const getApplicationsByStatus = (status: string) => {
    return applications.filter(app => app.status === status);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (!over) return;
    
    const applicationId = active.id as string;
    const newStatus = over.id as string;
    
    const application = applications.find(app => app._id === applicationId);
    
    if (application && application.status !== newStatus) {
      try {
        await updateStatus(applicationId, newStatus as any);
      } catch (error) {
        console.error('Failed to update status:', error);
      }
    }
  };

  return (
    <div className="p-6 bg-red-200" >
      {/* Header with stats */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Job Applications</h2>
            <p className="text-gray-500 mt-1">Track and manage your job search progress</p>
          </div>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="
              px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 
              text-white rounded-lg hover:from-blue-600 hover:to-blue-700 
              transition-all duration-200 shadow-md hover:shadow-lg
              flex items-center space-x-2 font-semibold
            "
          >
            <span className="text-xl">+</span>
            <span>Add Application</span>
          </button>
        </div>
        
        {/* Statistics summary */}
        <div className="grid grid-cols-5 gap-4 mb-6">
          {columns.map(col => (
            <div key={col.id} className="bg-white rounded-lg p-3 shadow-sm text-center">
              <div className="text-2xl mb-1">{col.icon}</div>
              <div className="text-sm text-gray-600">{col.title}</div>
              <div className="text-2xl font-bold text-gray-900">
                {getApplicationsByStatus(col.id).length}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Kanban Board */}
      <DndContext 
        collisionDetection={closestCorners}
        onDragEnd={handleDragEnd}
        sensors={sensors}
      >
        {/* <div className="flex space-x-6 overflow-x-auto pb-6 custom-scrollbar"> */}
        <div className="flex gap-6 overflow-x-auto pb-6 flex-nowrap items-start">
          {columns.map((column) => (
            <SortableContext
              key={column.id}
              items={getApplicationsByStatus(column.id).map(app => app._id)}
              strategy={verticalListSortingStrategy}
            >
              <KanbanColumn
                id={column.id}
                title={column.title}
                icon={column.icon}
                applications={getApplicationsByStatus(column.id)}
                color={column.color}
              />
            </SortableContext>
          ))}
        </div>
      </DndContext>

      <ApplicationModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        mode="create"
      />
    </div>
  );
};

export default KanbanBoard;