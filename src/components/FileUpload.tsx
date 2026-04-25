import React, { useCallback } from 'react';
import { useDropzone, type DropzoneOptions, type DropzoneState } from 'react-dropzone';
import Papa from 'papaparse';
import { Upload, FileSpreadsheet, CheckCircle, AlertCircle } from 'lucide-react';
import { Card, CardContent } from './ui/card';
import { cn } from '../lib/utils';

interface FileUploadProps {
  onDataLoaded: (data: any[]) => void;
  isLoading: boolean;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onDataLoaded, isLoading }) => {
  const [status, setStatus] = React.useState<'idle' | 'success' | 'error'>('idle');

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    Papa.parse(file, {
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      complete: (results) => {
        setStatus('success');
        setTimeout(() => setStatus('idle'), 2000);
        onDataLoaded(results.data as any[]);
      },
      error: () => {
        setStatus('error');
        setTimeout(() => setStatus('idle'), 3000);
      }
    });
  }, [onDataLoaded]);

  const options: DropzoneOptions = React.useMemo(() => ({
    onDrop,
    accept: { 'text/csv': ['.csv'] } as Record<string, string[]>,
    maxFiles: 1,
    disabled: isLoading,
  }), [onDrop, isLoading]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone(options);

  const isDragReject = isDragActive; // Simplified - react-dropzone shows visual feedback via class names
  const rootProps = getRootProps({ onClick: undefined });
  const inputProps = getInputProps();

  return (
    <Card
      {...rootProps}
      className={cn(
        "relative cursor-pointer transition-all duration-300 border-2 border-dashed overflow-hidden group",
        isDragActive && "border-brand bg-brand/5 scale-[1.01]",
        !isDragActive && "hover:border-brand/50 hover:bg-muted/50",
        isLoading && "opacity-50 pointer-events-none",
        status === 'success' && "border-green-500 bg-green-50/50",
        status === 'error' && "border-destructive bg-destructive/5"
      )}
    >
      <CardContent className="flex flex-col items-center justify-center py-16 px-8 gap-5">
        <input {...inputProps} />

        {/* Status icon */}
        <div className={cn(
          "relative w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-300",
          isDragActive && "bg-brand/10 scale-110",
          status === 'success' && "bg-green-100",
          status === 'error' && "bg-destructive/10",
          !isDragActive && status === 'idle' && "bg-muted group-hover:bg-brand/10 group-hover:scale-105"
        )}>
          {status === 'success' ? (
            <CheckCircle className="w-7 h-7 text-green-600" />
          ) : status === 'error' ? (
            <AlertCircle className="w-7 h-7 text-destructive" />
          ) : (
            <Upload className={cn(
              "w-7 h-7 transition-colors duration-300",
              isDragActive ? "text-brand" : "text-muted-foreground group-hover:text-brand"
            )} />
          )}
        </div>

        {/* Text content */}
        <div className="text-center space-y-2">
          {isDragActive ? (
            <h3 className="text-lg font-semibold text-brand font-[family-name:var(--font-display)]">
              Drop your file here
            </h3>
          ) : status === 'success' ? (
            <h3 className="text-lg font-semibold text-green-600 font-[family-name:var(--font-display)]">
              File loaded!
            </h3>
          ) : status === 'error' ? (
            <h3 className="text-lg font-semibold text-destructive font-[family-name:var(--font-display)]">
              Failed to parse file
            </h3>
          ) : (
            <h3 className="text-lg font-semibold font-[family-name:var(--font-display)]">
              Upload your data
            </h3>
          )}
          <p className="text-sm text-muted-foreground max-w-sm mx-auto">
            Drag and drop a CSV file, or click to browse from your device
          </p>
        </div>

        {/* Format badge */}
        <div className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground px-3 py-1.5 rounded-full bg-muted border border-border">
          <FileSpreadsheet className="w-3.5 h-3.5" />
          <span>CSV format</span>
        </div>
      </CardContent>
    </Card>
  );
};