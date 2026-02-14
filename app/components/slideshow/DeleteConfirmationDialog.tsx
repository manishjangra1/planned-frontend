import React from 'react';

interface DeleteConfirmationDialogProps {
  isOpen: boolean;
  onClose: () => void;
  handleDelete: () => Promise<void>;
  loading: boolean;
}

const DeleteConfirmationDialog: React.FC<DeleteConfirmationDialogProps> = ({ isOpen, onClose, handleDelete, loading }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[600] flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-3xl shadow-xl w-xl">
        <h3 className="text-2xl font-bold mb-6 text-center">Delete Slideshow</h3>
        <p className="text-lg text-gray-600 mb-8 text-center">Are you sure you want to delete this slideshow?</p>
        <div className="flex justify-end space-x-4">
          <button
            onClick={onClose}
            className="px-6 py-2.5 text-gray-600 bg-gray-100 rounded-xl font-medium hover:bg-gray-200 transition"
            aria-label="Cancel delete slideshow"
          >
            Cancel
          </button>
          <button
            onClick={handleDelete}
            className="px-8 py-2.5 bg-red-600 text-white rounded-xl font-medium shadow-lg hover:bg-red-700 transition"
            disabled={loading}
            aria-label="Confirm delete slideshow"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteConfirmationDialog;