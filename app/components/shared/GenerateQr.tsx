import React, { useState, useEffect } from 'react';
import { urlService } from '@/app/utils/urlService';

interface GenerateQrProps {
  targetUrl?: string;
  size?: string;
}

const GenerateQr: React.FC<GenerateQrProps> = ({ 
  targetUrl, 
  size = '200x200' 
}) => {
  const [qrCodeUrl, setQrCodeUrl] = useState('');

  useEffect(() => {
    const url = targetUrl || window.location.href;
    const qrUrl = urlService.getQRCodeUrl(url, size);
    setQrCodeUrl(qrUrl);
  }, [targetUrl, size]);

  return (
    <div>
      {qrCodeUrl && (
        <img src={qrCodeUrl} alt="QR Code" />
      )}
    </div>
  );
};

export default GenerateQr;