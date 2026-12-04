import React, { useEffect, useRef, useState } from 'react';
import { Camera, RefreshCw, RotateCcw, Trash2, Upload } from 'lucide-react';
import defaultProfileImg from '../assets/images/mintorain_profile.png';

const STORAGE_KEY = 'mintorain_profile_photo_v1';
const CLEARED_SENTINEL = '__CLEARED__';

function resizeImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('파일을 읽지 못했습니다.'));
    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== 'string') {
        reject(new Error('이미지 형식이 올바르지 않습니다.'));
        return;
      }

      const img = new Image();
      img.onerror = () => reject(new Error('이미지를 불러오지 못했습니다.'));
      img.onload = () => {
        const maxSize = 640;
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        try {
          resolve(canvas.toDataURL('image/jpeg', 0.88));
        } catch {
          resolve(result);
        }
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

export function ProfilePhotoSlot() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [photoUrl, setPhotoUrl] = useState<string | null>(defaultProfileImg);
  const [isDragging, setIsDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === CLEARED_SENTINEL) {
        setPhotoUrl(null);
      } else if (saved) {
        setPhotoUrl(saved);
      }
    } catch {
      // Ignore storage access restrictions
    }
  }, []);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorMsg('이미지 파일(JPG, PNG 등)만 넣을 수 있어요.');
      return;
    }

    setErrorMsg(null);
    try {
      const dataUrl = await resizeImageToDataUrl(file);
      setPhotoUrl(dataUrl);
      try {
        window.localStorage.setItem(STORAGE_KEY, dataUrl);
      } catch {
        // Photo stays visible for this session even if storage quota is full
      }
    } catch {
      setErrorMsg('사진을 불러오는 중 문제가 생겼어요. 다른 사진으로 시도해 주세요.');
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    void handleFile(file);
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    void handleFile(file);
  };

  const handleRemove = () => {
    setPhotoUrl(null);
    setErrorMsg(null);
    try {
      window.localStorage.setItem(STORAGE_KEY, CLEARED_SENTINEL);
    } catch {
      // Ignore storage access restrictions
    }
  };

  const handleRestoreDefault = () => {
    setPhotoUrl(defaultProfileImg);
    setErrorMsg(null);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage access restrictions
    }
  };

  const isDefaultPhoto = photoUrl === defaultProfileImg;

  return (
    <div className="flex flex-col items-center shrink-0">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleInputChange}
        className="sr-only"
        aria-label="프로필 사진 선택"
      />

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        aria-label={photoUrl ? '사진 바꾸기' : '동그란 사진 칸에 사진 첨부하기'}
        className={`group relative w-44 h-44 sm:w-48 sm:h-48 rounded-full overflow-hidden flex flex-col items-center justify-center transition-all duration-150 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-black cursor-pointer ${
          photoUrl
            ? `border-[3px] border-black ${
                isDefaultPhoto ? 'bg-[#FFE500]' : 'bg-white'
              } shadow-[6px_6px_0_0_#000] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[8px_8px_0_0_#000]`
            : isDragging
              ? 'border-[3px] border-dashed border-black bg-[#FFE500] text-black shadow-[6px_6px_0_0_#000] scale-[1.02]'
              : 'border-[3px] border-dashed border-black bg-[#FFFDF5] text-black shadow-[6px_6px_0_0_#000] hover:bg-[#FFE500] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[8px_8px_0_0_#000]'
        }`}
      >
        {photoUrl ? (
          <>
            <img
              src={photoUrl}
              alt="민토레인 이신우 강사 프로필 사진"
              referrerPolicy="no-referrer"
              className={`w-full h-full object-cover ${isDefaultPhoto ? 'object-top pt-2' : ''}`}
            />
            <span className="absolute inset-0 bg-black/65 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-150 flex flex-col items-center justify-center gap-1.5 text-[#FFE500] text-base font-black">
              <Camera className="w-6 h-6" aria-hidden="true" />
              <span>사진 바꾸기</span>
            </span>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center gap-2 px-4 text-center">
            <div className="w-12 h-12 border-2 border-black bg-white flex items-center justify-center shadow-[3px_3px_0_0_#000]">
              {isDragging ? (
                <Upload className="w-6 h-6 text-black" aria-hidden="true" />
              ) : (
                <Camera className="w-6 h-6 text-black" aria-hidden="true" />
              )}
            </div>
            <span className="text-lg font-black text-black whitespace-nowrap">
              사진 넣기
            </span>
            <span className="text-sm font-bold text-neutral-700 whitespace-nowrap">
              클릭 또는 끌어놓기
            </span>
          </div>
        )}
      </button>

      {photoUrl ? (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-black text-black bg-[#FFE500] border-2 border-black shadow-[3px_3px_0_0_#000] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0_0_#000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all duration-100 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>바꾸기</span>
          </button>
          {!isDefaultPhoto && (
            <button
              type="button"
              onClick={handleRestoreDefault}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-black text-black bg-white border-2 border-black shadow-[3px_3px_0_0_#000] hover:bg-neutral-100 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0_0_#000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all duration-100 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>기본 사진</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleRemove}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-black text-black bg-white border-2 border-black shadow-[3px_3px_0_0_#000] hover:bg-[#FF4D29] hover:text-white hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0_0_#000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all duration-100 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black"
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" />
            <span>비우기</span>
          </button>
        </div>
      ) : (
        <div className="mt-5 flex items-center justify-center">
          <button
            type="button"
            onClick={handleRestoreDefault}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-black text-black bg-[#FFE500] border-2 border-black shadow-[3px_3px_0_0_#000] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0_0_#000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all duration-100 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>민토레인 사진 넣기</span>
          </button>
        </div>
      )}

      {errorMsg && (
        <p role="alert" className="mt-3 px-3 py-1.5 text-sm font-bold text-white bg-[#FF3B30] border-2 border-black text-center">
          {errorMsg}
        </p>
      )}
    </div>
  );
}
