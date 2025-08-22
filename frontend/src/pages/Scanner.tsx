import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Html5Qrcode } from 'html5-qrcode';
import toast from 'react-hot-toast';

export default function Scanner() {
  const navigate = useNavigate();
  const [isScanning, setIsScanning] = useState(false);
  const [manualCode, setManualCode] = useState('');
  const scannerRef = useRef<Html5Qrcode | null>(null);

  useEffect(() => {
    return () => {
      if (scannerRef.current?.isScanning) {
        scannerRef.current.stop();
      }
    };
  }, []);

  const startScanner = async () => {
    try {
      const scanner = new Html5Qrcode('scanner-region');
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
      toast.error('Failed to access camera. Please check permissions.');
      console.error('Scanner error:', error);
    }
  };

  const stopScanner = async () => {
    if (scannerRef.current?.isScanning) {
      await scannerRef.current.stop();
      setIsScanning(false);
    }
  };

  const handleScanSuccess = (decodedText: string) => {
    stopScanner();
    
    // Extract product ID from QR code URL
    const match = decodedText.match(/\/scan\/([^\/\?]+)/);
    if (match) {
      navigate(`/products/${match[1]}`);
    } else {
      toast.error('Invalid QR code format');
      startScanner();
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualCode) {
      navigate(`/products/${manualCode}`);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const scanner = new Html5Qrcode('file-scanner');
      const result = await scanner.scanFile(file, true);
      handleScanSuccess(result);
    } catch (error) {
      toast.error('Failed to read QR code from image');
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Scan QR Code</h1>

      <div className="card mb-6">
        <div id="scanner-region" className="mb-4"></div>
        <div id="file-scanner" style={{ display: 'none' }}></div>
        
        {!isScanning ? (
          <button onClick={startScanner} className="btn-primary w-full">
            Start Scanner
          </button>
        ) : (
          <button onClick={stopScanner} className="btn-secondary w-full">
            Stop Scanner
          </button>
        )}
      </div>

      <div className="card mb-6">
        <h3 className="text-lg font-semibold mb-4">Upload QR Code Image</h3>
        <input
          type="file"
          accept="image/*"
          onChange={handleFileUpload}
          className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100"
        />
      </div>

      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Manual Entry</h3>
        <form onSubmit={handleManualSubmit} className="flex gap-3">
          <input
            type="text"
            value={manualCode}
            onChange={(e) => setManualCode(e.target.value)}
            placeholder="Enter product ID or code"
            className="input-field flex-1"
          />
          <button type="submit" className="btn-primary">
            Search
          </button>
        </form>
      </div>
    </div>
  );
}