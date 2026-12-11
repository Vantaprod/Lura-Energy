'use client';

import React, { useState, useRef, useEffect } from 'react';

export type SelectOption = {
  value: string;
  label: string;
};

export type SelectProps = {
  id?: string;
  name?: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  disabled?: boolean;
  fullWidth?: boolean;
  minWidth?: number | string;
  className?: string;
  style?: React.CSSProperties;
  'aria-label'?: string;
};

export function Select({
  id,
  name,
  value,
  onChange,
  options,
  placeholder = 'Select...',
  disabled = false,
  fullWidth = false,
  minWidth,
  className,
  style,
  'aria-label': ariaLabel,
}: SelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Find the label for the currently selected value
  const selectedOption = options.find((opt) => opt.value === value);
  const displayLabel = selectedOption ? selectedOption.label : (placeholder || 'Select...');

  // Handle clicking outside to close the dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div
      ref={containerRef}
      className={`custom-select-container ${className || ''}`}
      style={{
        position: 'relative',
        width: fullWidth ? '100%' : undefined,
        minWidth: minWidth,
        ...style,
      }}
    >
      {/* Hidden input for HTML forms */}
      {name && <input type="hidden" name={name} value={value} />}

      {/* Dropdown Toggle Button */}
      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={ariaLabel}
        onClick={() => setIsOpen(!isOpen)}
        style={{
          width: '100%',
          padding: '10px 14px',
          borderRadius: '6px',
          border: '1px solid #DDE2EB',
          backgroundColor: disabled ? '#F4F6F9' : '#FFFFFF',
          color: '#0A1550',
          fontSize: '14px',
          fontFamily: 'inherit',
          cursor: disabled ? 'not-allowed' : 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          textAlign: 'left',
          outline: 'none',
          transition: 'border-color 150ms ease',
        }}
      >
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {displayLabel}
        </span>
        <svg
          width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
          style={{ transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 150ms ease' }}
        >
          <polyline points="6 9 12 15 18 9"></polyline>
        </svg>
      </button>

      {/* Dropdown Menu */}
      {isOpen && !disabled && (
        <ul
          role="listbox"
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            marginTop: '4px',
            padding: '4px 0',
            backgroundColor: '#FFFFFF',
            border: '1px solid #DDE2EB',
            borderRadius: '6px',
            boxShadow: '0 4px 12px rgba(10, 21, 80, 0.08)',
            zIndex: 50,
            maxHeight: '260px',
            overflowY: 'auto',
            listStyle: 'none',
          }}
        >
          {placeholder && (
            <li
              role="option"
              aria-selected={value === ''}
              onClick={() => {
                onChange('');
                setIsOpen(false);
              }}
              style={{
                padding: '10px 14px',
                cursor: 'pointer',
                fontSize: '14px',
                color: value === '' ? '#1428A0' : '#6B7686',
                backgroundColor: value === '' ? '#F4F6FB' : 'transparent',
              }}
            >
              {placeholder}
            </li>
          )}
          {options.map((opt) => (
            <li
              key={opt.value}
              role="option"
              aria-selected={value === opt.value}
              onClick={() => {
                onChange(opt.value);
                setIsOpen(false);
              }}
              style={{
                padding: '10px 14px',
                cursor: 'pointer',
                fontSize: '14px',
                color: value === opt.value ? '#1428A0' : '#0A1550',
                backgroundColor: value === opt.value ? '#F4F6FB' : 'transparent',
                fontWeight: value === opt.value ? 600 : 400,
              }}
              onMouseEnter={(e) => {
                if (value !== opt.value) e.currentTarget.style.backgroundColor = '#F8FAFC';
              }}
              onMouseLeave={(e) => {
                if (value !== opt.value) e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              {opt.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}