import React, { useState, useEffect } from 'react';

const GenerateQr = () => {
  const [qrCodeUrl, setQrCodeUrl] = useState('');

  useEffect(() => {
    const currentUrl = window.location.href;
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(currentUrl)}`;
    setQrCodeUrl(qrUrl);
  }, []);

  return (
    <div>
      {qrCodeUrl && (
        <img src={qrCodeUrl} alt="QR Code" />
      )}
    </div>
  );
};

export default GenerateQr;