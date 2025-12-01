import React, { useRef } from 'react';
import { Button } from './Button';

interface ImageUploaderProps {
  onImageUpload: (base64: string, file: File) => void;
  label?: string;
  compact?: boolean;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageUpload, label = "上传图片", compact = false }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          onImageUpload(reader.result, file);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerClick = () => {
    fileInputRef.current?.click();
  };

  if (compact) {
    return (
      <>
        <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          accept="image/*" 
          onChange={handleFileChange}
        />
        <button 
          onClick={triggerClick}
          className="w-full h-full min-h-[120px] border-2 border-dashed border-slate-600 rounded-lg flex flex-col items-center justify-center text-slate-400 hover:text-primary hover:border-primary hover:bg-slate-800/50 transition-colors"
        >
          <svg className="w-8 h-8 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          <span className="text-xs">添加新衣</span>
        </button>
      </>
    );
  }

  return (
    <div className="w-full">
      <input 
        type="file" 
        ref={fileInputRef} 
        className="hidden" 
        accept="image/*" 
        onChange={handleFileChange}
      />
      <div 
        onClick={triggerClick}
        className="group relative w-full h-64 border-2 border-dashed border-slate-600 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-primary hover:bg-slate-800/50 transition-all duration-200 bg-card"
      >
        <div className="flex flex-col items-center text-slate-400 group-hover:text-primary transition-colors">
          <svg className="w-12 h-12 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <span className="text-sm font-medium">{label}</span>
          <span className="text-xs mt-1 text-slate-500">点击上传</span>
        </div>
      </div>
    </div>
  );
};