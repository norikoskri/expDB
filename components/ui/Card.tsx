import React from 'react';

type CardProps = {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  selected?: boolean;
};

export default function Card({ children, className = '', onClick, selected = false }: CardProps) {
  const clickableStyles = onClick ? 'cursor-pointer hover:shadow-md transition-shadow' : '';
  const selectedStyles = selected ? 'border-primary-600 border-2' : 'border border-gray-200';

  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-lg shadow-sm p-4 ${selectedStyles} ${clickableStyles} ${className}`}
    >
      {children}
    </div>
  );
}
