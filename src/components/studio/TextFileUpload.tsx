import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { FileText, X, Upload, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import mammoth from 'mammoth';

const ACCEPTED_EXTENSIONS = ['.txt', '.md', '.csv', '.json', '.xml', '.html', '.rtf', '.docx'];
const ACCEPTED_MIME_TYPES = [
  'text/plain',
  'text/markdown',
  'text/csv',
  'application/json',
  'text/xml',
  'application/xml',
  'text/html',
  'application/rtf',
  'text/rtf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

interface TextFileUploadProps {
  onTextExtracted: (text: string) => void;
  disabled?: boolean;
}

export const TextFileUpload = ({ onTextExtracted, disabled }: TextFileUploadProps) => {
  const [loading, setLoading] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isAcceptedFile = (file: File): boolean => {
    const ext = '.' + file.name.split('.').pop()?.toLowerCase();
    return (
      ACCEPTED_EXTENSIONS.includes(ext) ||
      ACCEPTED_MIME_TYPES.some((mime) => file.type === mime) ||
      file.type.startsWith('text/')
    );
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!isAcceptedFile(file)) {
      toast.error('Unsupported file type. Use TXT, MD, CSV, JSON, XML, HTML, or DOCX.');
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      toast.error('File is too large (max 5MB)');
      return;
    }

    setLoading(true);
    try {
      const ext = file.name.split('.').pop()?.toLowerCase();
      let extracted = '';

      if (ext === 'docx') {
        // Parse DOCX using mammoth
        const arrayBuffer = await file.arrayBuffer();
        const result = await mammoth.extractRawText({ arrayBuffer });
        extracted = result.value;
      } else {
        const text = await file.text();

        if (!text.trim()) {
          toast.error('File is empty');
          return;
        }

        extracted = text;

        if (ext === 'json') {
          try {
            const parsed = JSON.parse(text);
            extracted = typeof parsed === 'string' ? parsed : JSON.stringify(parsed, null, 2);
          } catch {
            // Use raw text if JSON parsing fails
          }
        }

        if (ext === 'html' || ext === 'xml') {
          const div = document.createElement('div');
          div.innerHTML = extracted;
          extracted = div.textContent || div.innerText || extracted;
        }
      }

      if (!extracted.trim()) {
        toast.error('File is empty');
        return;
      }

      // Truncate very long texts with a warning
      const MAX_CHARS = 15000;
      if (extracted.length > MAX_CHARS) {
        extracted = extracted.slice(0, MAX_CHARS);
        toast.warning(`Text truncated to ${MAX_CHARS.toLocaleString()} characters`);
      }

      setFileName(file.name);
      onTextExtracted(extracted.trim());
      toast.success(`"${file.name}" loaded`);
    } catch (err) {
      console.error('File read error:', err);
      toast.error('Failed to read file');
    } finally {
      setLoading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRemove = () => {
    setFileName(null);
    onTextExtracted('');
  };

  return (
    <div className="space-y-2">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept={ACCEPTED_EXTENSIONS.join(',')}
        className="hidden"
      />

      {fileName ? (
        <div className="flex items-center gap-3 p-3 rounded-xl border border-primary/30 bg-primary/5">
          <FileText className="w-5 h-5 text-primary flex-shrink-0" />
          <span className="text-sm font-medium truncate flex-1">{fileName}</span>
          <button
            onClick={handleRemove}
            className="p-1.5 rounded-lg hover:bg-destructive/10 transition-colors"
            aria-label="Remove file"
          >
            <X className="w-4 h-4 text-muted-foreground hover:text-destructive" />
          </button>
        </div>
      ) : (
        <Button
          type="button"
          variant="outline"
          onClick={() => fileInputRef.current?.click()}
          disabled={disabled || loading}
          className="w-full h-28 border-dashed border-2 flex flex-col items-center justify-center gap-2 hover:border-primary/50 hover:bg-primary/5 transition-colors"
        >
          {loading ? (
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
          ) : (
            <>
              <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center">
                <Upload className="w-5 h-5 text-muted-foreground" />
              </div>
              <div className="text-center">
                <p className="font-medium text-sm">Upload article file</p>
                <p className="text-xs text-muted-foreground">TXT, MD, CSV, JSON, HTML, DOCX up to 5MB</p>
              </div>
            </>
          )}
        </Button>
      )}
    </div>
  );
};
