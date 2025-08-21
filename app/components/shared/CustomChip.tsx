import React from 'react';
import clsx from 'clsx';

interface ChipProps {
  label: string;
  status?: 'success' | 'error' | 'default' | 'info';
  className?: string;
  size?: 'small' | 'medium' | 'large';
  color?: 'success' | 'error' | 'default';
}

const CustomChip: React.FC<ChipProps> = ({
  label,
  status = 'default',
  className = '',
  size = 'small',
}) => {
  const baseStyles = 'rounded-full px-2 font-medium text-center inline-block';
  
  const sizeStyles = {
    small: 'text-xs py-0.5',
    medium: 'text-sm py-1',
    large: 'text-base py-1.5',
  };

  const statusStyles = {
    success: 'bg-green-100 text-green-700',
    error: 'bg-red-100 text-red-700',
    default: 'bg-gray-200 text-gray-800',
    info: 'bg-yellow-100 text-yellow-700',
  };

  return (
    <span
      className={clsx(
        baseStyles,
        sizeStyles[size],
        statusStyles[status],
        className
      )}
    >
      {label}
    </span>
  );
};

export default CustomChip;
