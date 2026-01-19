import { useState, useCallback } from 'react';
import { Upload, File, Check, Loader2, X } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface UploadedFile {
  name: string;
  size: number;
  type: string;
  status: 'uploading' | 'analyzing' | 'complete';
  extractedData?: {
    totalCost?: number;
    hardCosts?: number;
    softCosts?: number;
    landCost?: number;
  };
}

interface FileUploadProps {
  onFilesChange: (files: UploadedFile[]) => void;
}

export function FileUpload({ onFilesChange }: FileUploadProps) {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  const simulateAnalysis = (file: UploadedFile) => {
    // Simulate uploading
    setTimeout(() => {
      setFiles(prev => prev.map(f => 
        f.name === file.name ? { ...f, status: 'analyzing' as const } : f
      ));
      
      // Simulate analysis
      setTimeout(() => {
        const extractedData = {
          totalCost: 47200000,
          hardCosts: 32400000,
          softCosts: 8700000,
          landCost: 4200000
        };
        
        setFiles(prev => {
          const updated = prev.map(f => 
            f.name === file.name ? { ...f, status: 'complete' as const, extractedData } : f
          );
          onFilesChange(updated);
          return updated;
        });
      }, 2000);
    }, 1000);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const droppedFiles = Array.from(e.dataTransfer.files);
    const newFiles: UploadedFile[] = droppedFiles.map(file => ({
      name: file.name,
      size: file.size,
      type: file.type,
      status: 'uploading' as const
    }));
    
    setFiles(prev => [...prev, ...newFiles]);
    newFiles.forEach(simulateAnalysis);
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    
    const selectedFiles = Array.from(e.target.files);
    const newFiles: UploadedFile[] = selectedFiles.map(file => ({
      name: file.name,
      size: file.size,
      type: file.type,
      status: 'uploading' as const
    }));
    
    setFiles(prev => [...prev, ...newFiles]);
    newFiles.forEach(simulateAnalysis);
  };

  const removeFile = (fileName: string) => {
    setFiles(prev => {
      const updated = prev.filter(f => f.name !== fileName);
      onFilesChange(updated);
      return updated;
    });
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const formatCurrency = (amount: number) => {
    return `$${(amount / 1000000).toFixed(1)}M`;
  };

  return (
    <div className="space-y-4">
      <Card
        className={`border-2 border-dashed p-8 text-center transition-colors cursor-pointer ${
          isDragging ? 'border-primary bg-primary/5' : 'border-muted-foreground/25 hover:border-primary/50'
        }`}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => document.getElementById('file-input')?.click()}
      >
        <input
          id="file-input"
          type="file"
          multiple
          accept=".pdf,.xlsx,.xls,.doc,.docx,.png,.jpg,.jpeg"
          className="hidden"
          onChange={handleFileSelect}
        />
        <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
        <p className="text-lg font-medium text-foreground mb-1">
          Drag files here or click to browse
        </p>
        <p className="text-sm text-muted-foreground">
          Accepts: PDF, Excel, Word, Images
        </p>
      </Card>

      {files.length > 0 && (
        <div className="space-y-3">
          <p className="text-sm font-medium text-muted-foreground">
            Uploaded Files ({files.length})
          </p>
          {files.map((file) => (
            <Card key={file.name} className="p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 flex-1">
                  <File className="w-5 h-5 text-primary mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground truncate">{file.name}</p>
                    <p className="text-xs text-muted-foreground">{formatFileSize(file.size)}</p>
                    
                    {file.status === 'uploading' && (
                      <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Uploading...</span>
                      </div>
                    )}
                    
                    {file.status === 'analyzing' && (
                      <div className="flex items-center gap-2 mt-2 text-sm text-primary">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Analyzing "{file.name}"...</span>
                      </div>
                    )}
                    
                    {file.status === 'complete' && file.extractedData && (
                      <div className="mt-3 p-3 bg-emerald-50 rounded-lg border border-emerald-200">
                        <div className="flex items-center gap-2 text-sm text-emerald-700 font-medium mb-2">
                          <Check className="w-4 h-4" />
                          <span>Analysis Complete</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div>
                            <span className="text-muted-foreground">Total Cost: </span>
                            <span className="font-mono font-medium">{formatCurrency(file.extractedData.totalCost!)}</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Hard Costs: </span>
                            <span className="font-mono font-medium">{formatCurrency(file.extractedData.hardCosts!)}</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Soft Costs: </span>
                            <span className="font-mono font-medium">{formatCurrency(file.extractedData.softCosts!)}</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Land: </span>
                            <span className="font-mono font-medium">{formatCurrency(file.extractedData.landCost!)}</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-muted-foreground hover:text-destructive"
                  onClick={() => removeFile(file.name)}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <div className="text-sm text-muted-foreground">
        <p className="font-medium mb-1">Common documents:</p>
        <ul className="space-y-1">
          <li className="flex items-center gap-2">
            <Check className="w-3.5 h-3.5 text-emerald-500" />
            Development Budget (most important!)
          </li>
          <li className="flex items-center gap-2">
            <Check className="w-3.5 h-3.5 text-emerald-500" />
            Pro Forma / Financial Model
          </li>
          <li className="flex items-center gap-2">
            <span className="w-3.5 h-3.5 rounded-full border border-muted-foreground/50" />
            Market Study
          </li>
          <li className="flex items-center gap-2">
            <span className="w-3.5 h-3.5 rounded-full border border-muted-foreground/50" />
            Construction Contract
          </li>
        </ul>
      </div>
    </div>
  );
}
