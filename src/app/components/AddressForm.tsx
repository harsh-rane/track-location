'use client';

import { useEffect, useRef, useState } from 'react';
import type { AddressFields } from '@/app/page';
import { suggestAddresses } from '../lib/api';

interface AddressFormProps {
  onSearch: (query: string) => void;
  onSelectSuggestion: (lat: number, lon: number, addr: AddressFields) => void;
  onClear: () => void;
}

interface DummySuggestion {
  label: string;
  lat: number;
  lon: number;
  address: AddressFields;
}

export default function AddressForm({
  onSearch,
  onSelectSuggestion,
  onClear,
}: AddressFormProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const [query, setQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState<DummySuggestion[]>([]);
  
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!query) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const result = await suggestAddresses(query);

        if (result.length > 0) {
          const updatedResult = result.map(suggestion => ({
            label: suggestion.displayName,
            lat: suggestion.lat,
            lon: suggestion.lon,
            address: suggestion
          }));

          setSuggestions(updatedResult);
        } else {
          setSuggestions([]);
        }
      } catch (err) {
        console.error("Error fetching suggestions:", err);
        setSuggestions([]);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [query]);


  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);
    setShowSuggestions(!!value);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    onSearch(trimmed); // will call your geocodeAddress() from page.tsx
    setShowSuggestions(false);
  };

  const handleSelect = (s: DummySuggestion) => {
    setQuery(s.label);
    setShowSuggestions(false);
    // onSelectSuggestion(s.lat, s.lon, s.address);
  };

  const handleClearInput = () => {
    setQuery('');
    onClear();
  };

  return (
    <form onSubmit={handleSubmit} style={{ position: 'relative' }}>
      <label
        htmlFor="address-input"
        style={{ display: 'block', fontWeight: 500, marginBottom: 4 }}
      >
        Enter address (Maharashtra, India)
      </label>

      <div className="relative" ref={wrapperRef}>
      <input
        id="address-input"
        type="text"
        placeholder="Start typing, e.g. “Pune railway station”"
        value={query}
        onChange={e => {
          handleInputChange(e);
        }}
        onFocus={() => setShowSuggestions(true)}
        autoComplete="off"
        style={{
          width: '100%',
          padding: '8px 10px',
          borderRadius: 8,
          border: '1px solid #ccc',
          fontSize: 14
        }}
      />
      { query && 
      <div className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer" onClick={() => handleClearInput()}>X</div>
      }
      {showSuggestions && suggestions.length > 0 && (
        <ul
          style={{
            position: 'absolute',
            zIndex: 9000,
            top: '100%',
            left: 0,
            right: 0,
            margin: 0,
            padding: 0,
            listStyle: 'none',
            background: '#fff',
            border: '1px solid #ddd',
            borderTop: 'none',
            borderBottomLeftRadius: 8,
            borderBottomRightRadius: 8,
            maxHeight: 180,
            overflowY: 'auto',
            fontSize: 14
          }}
        >
          {suggestions.map(s => (
            <li
              key={s.label}
              onMouseDown={e => {
                // prevent input blur before click fires
                e.preventDefault();
              }}
              onClick={() => handleSelect(s)}
              style={{
                padding: '8px 10px',
                cursor: 'pointer'
              }}
            >
              {s.label}
            </li>
          ))}
        </ul>
      )}
      </div>

      <button
        type="submit"
        style={{
          marginTop: 12,
          padding: '8px 14px',
          borderRadius: 999,
          border: 'none',
          background: '#000',
          color: '#fff',
          fontSize: 14,
          fontWeight: 500,
          cursor: 'pointer'
        }}
        // onClick={() => onsubmit()}
      >
        Click to Search
      </button>
    </form>
  );
}
