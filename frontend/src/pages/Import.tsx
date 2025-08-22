import { useState } from 'react';
import toast from 'react-hot-toast';

export default function Import() {
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      const validTypes = ['.csv', '.xlsx', '.xls'];
      const fileExtension = selectedFile.name.substring(selectedFile.name.lastIndexOf('.'));
      
      if (!validTypes.includes(fileExtension)) {
        toast.error('Please select a CSV or Excel file');
        return;
      }
      
      if (selectedFile.size > 10 * 1024 * 1024) {
        toast.error('File size must be less than 10MB');
        return;
      }
      
      setFile(selectedFile);
    }
  };

  const handleImport = async () => {
    if (!file) {
      toast.error('Please select a file first');
      return;
    }

    setIsProcessing(true);
    
    // TODO: Implement actual import logic
    toast.success('Import feature coming soon!');
    
    setIsProcessing(false);
  };

  const downloadTemplate = () => {
    // Create sample CSV content
    const csvContent = 'Product Name,Product Code,Barcode\nSample Product 1,PROD001,123456789\nSample Product 2,PROD002,987654321';
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'product_import_template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Import Products</h1>

      <div className="card mb-6">
        <h3 className="text-lg font-semibold mb-4">Download Template</h3>
        <p className="text-gray-600 mb-4">
          Download a sample template to see the required format for importing products.
        </p>
        <button onClick={downloadTemplate} className="btn-secondary">
          Download CSV Template
        </button>
      </div>

      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Upload File</h3>
        
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
          <div className="mb-4">
            <span className="text-4xl">📤</span>
          </div>
          
          <input
            type="file"
            id="file-upload"
            accept=".csv,.xlsx,.xls"
            onChange={handleFileChange}
            className="hidden"
          />
          
          <label
            htmlFor="file-upload"
            className="cursor-pointer text-primary-600 hover:text-primary-700 font-medium"
          >
            Click to upload
          </label>
          
          <p className="text-sm text-gray-500 mt-2">
            or drag and drop CSV or Excel file here
          </p>
          
          <p className="text-xs text-gray-400 mt-2">
            Maximum file size: 10MB
          </p>
        </div>

        {file && (
          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <p className="text-sm font-medium text-gray-700">Selected file:</p>
            <p className="text-sm text-gray-600">{file.name}</p>
            <p className="text-xs text-gray-500">
              Size: {(file.size / 1024).toFixed(2)} KB
            </p>
          </div>
        )}

        <div className="mt-6 flex gap-3">
          <button
            onClick={handleImport}
            disabled={!file || isProcessing}
            className="btn-primary flex-1"
          >
            {isProcessing ? 'Processing...' : 'Import Products'}
          </button>
          
          {file && (
            <button
              onClick={() => setFile(null)}
              className="btn-secondary"
            >
              Clear
            </button>
          )}
        </div>
      </div>
    </div>
  );
}