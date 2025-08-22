import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Html5Qrcode } from 'html5-qrcode';

export default function PublicScan() {
  const navigate = useNavigate();
  const [isScanning, setIsScanning] = useState(false);
  const scannerRef = useRef<Html5Qrcode | null>(null);

  useEffect(() => {
    // Auto-start scanner on mount
    startScanner();
    
    return () => {
      if (scannerRef.current?.isScanning) {
        scannerRef.current.stop();
      }
    };
  }, []);

  const startScanner = async () => {
    try {
      const scanner = new Html5Qrcode('public-scanner');
      scannerRef.current = scanner;
      
      await scanner.start(
        { facingMode: 'environment' },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
        },
        (decodedText) => {
          handleScanSuccess(decodedText);
        },
        () => {
          // Ignore errors during scanning
        }
      );
      
      setIsScanning(true);
    } catch (error) {
      console.error('Scanner error:', error);
    }
  };

  const handleScanSuccess = async (decodedText: string) => {
    if (scannerRef.current?.isScanning) {
      await scannerRef.current.stop();
    }
    
    // Extract product ID from QR code URL
    const match = decodedText.match(/\/scan\/([^\/\?]+)/);
    if (match) {
      navigate(`/scan/${match[1]}`);
    } else {
      // Retry scanning if invalid format
      startScanner();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <div className="text-center mb-8">
        <span className="text-4xl mb-4 block">📱</span>
        <h1 className="text-2xl font-bold text-gray-900">Scan Product QR Code</h1>
        <p className="text-gray-600 mt-2">Point your camera at the QR code</p>
      </div>

      <div className="bg-white rounded-lg shadow-lg p-4">
        <div id="public-scanner" className="w-full max-w-md"></div>
      </div>

      {!isScanning && (
        <button
          onClick={startScanner}
          className="mt-6 bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700"
        >
          Start Camera
        </button>
      )}
    </div>
  );
}