import React from 'react'
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import Button from '../ui/Button';
import { AlertCircle,  X } from 'lucide-react';

interface AlertDialogProps {
    open: boolean;
    handleClose: () => void;
    handleConfirm: () => void | any;
    confirmText: string;
    cancelText: string;
    title: string;
    description: string;
    isLoading?: boolean;
    icon?: React.ReactNode;
}

const AlertDialog = ({
    open,
    handleClose,
    handleConfirm,
    confirmText,
    cancelText,
    title,
    description,
    isLoading = false,
    icon = <AlertCircle className="w-8 h-8 text-red-600" />
}: AlertDialogProps) => {
    return (
        <div>
            <Dialog
                open={open}
                onClose={isLoading ? undefined : handleClose}
                aria-labelledby="alert-dialog-title"
                aria-describedby="alert-dialog-description"
                PaperProps={{
                    sx: {
                        borderRadius: '20px',
                        padding: '10px',
                        overflow: 'visible',
                        position: 'relative',
                        zIndex: '99999'
                    },
                }}
            >

                <button
                    onClick={isLoading ? undefined : handleClose}
                    disabled={isLoading}
                    className={`w-8 h-8 absolute right-2 top-2 rounded-full flex items-center justify-center transition-colors ${
                        isLoading 
                            ? 'bg-gray-50 cursor-not-allowed' 
                            : 'bg-gray-100 hover:bg-gray-200 cursor-pointer'
                    }`}
                >
                    <X className={`w-4 h-4 ${isLoading ? 'text-gray-400' : 'text-gray-600'}`} />
                </button>


                <DialogContent>
                    <div className=" relative text-center py-4">

                        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            {icon}

                        </div>
                        <DialogContentText id="alert-dialog-description">
                            <span className="block text-center w-full text-black font-semibold text-xl mb-2">
                                {title}
                            </span>
                            <span className="block text-center w-full font-medium text-gray-700 text-lg ">
                                {description}
                            </span>
                           
                        </DialogContentText>
                    </div>
                </DialogContent>

                <DialogActions className="p-6 pt-0 flex gap-3">
                    <Button
                        variant='outline'
                        className='flex-1 text-gray-700 hover:bg-gray-100'
                        onClick={handleClose}
                        disabled={isLoading}
                    >
                        {cancelText}
                    </Button>
                    <Button
                        variant='danger'
                        className='flex-1 bg-red-600 hover:bg-red-700 text-white flex items-center justify-center gap-2'
                        onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            if (!isLoading) {
                                handleConfirm();
                            }
                        }}
                        isLoading={isLoading}
                        disabled={isLoading}
                    >
                        {confirmText}
                    </Button>
                </DialogActions>
            </Dialog>
        </div>
    )
}

export default AlertDialog
