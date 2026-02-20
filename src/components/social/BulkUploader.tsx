import { useState, useRef } from 'react';
import { Upload, FileText, AlertCircle, CheckCircle, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface BulkUploadResult {
  index: number;
  success: boolean;
  postId?: string;
  error?: string;
}

interface ParsedPost {
  content: string;
  mediaUrl?: string;
  platforms: string[];
  accountIds: string[];
  scheduledFor?: string;
}

export function BulkUploader() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState<BulkUploadResult[] | null>(null);

  const parseCSV = (text: string): ParsedPost[] => {
    const lines = text.split('\n').filter(line => line.trim());
    if (lines.length < 2) return [];

    const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
    const posts: ParsedPost[] = [];

    for (let i = 1; i < lines.length; i++) {
      const values = parseCSVLine(lines[i]);
      const row: Record<string, string> = {};
      
      headers.forEach((header, idx) => {
        row[header] = values[idx] || '';
      });

      posts.push({
        content: row['content'] || row['caption'] || row['text'] || '',
        mediaUrl: row['media_url'] || row['mediaurl'] || row['url'] || undefined,
        platforms: (row['platforms'] || row['platform'] || 'instagram').split(';').map(p => p.trim()),
        accountIds: (row['account_ids'] || row['accountids'] || row['accounts'] || '').split(';').map(a => a.trim()),
        scheduledFor: row['scheduled_for'] || row['scheduledfor'] || row['date'] || undefined,
      });
    }

    return posts;
  };

  const parseCSVLine = (line: string): string[] => {
    const values: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        values.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    values.push(current.trim());
    return values;
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.csv')) {
      toast({ title: 'Błąd', description: 'Proszę wgrać plik CSV', variant: 'destructive' });
      return;
    }

    setIsUploading(true);
    setProgress(0);
    setResults(null);

    try {
      const text = await file.text();
      const posts = parseCSV(text);

      if (posts.length === 0) {
        toast({ title: 'Błąd', description: 'Nie znaleziono prawidłowych postów w CSV', variant: 'destructive' });
        setIsUploading(false);
        return;
      }

      if (posts.length > 100) {
        toast({ title: 'Error', description: 'Maximum 100 posts per upload', variant: 'destructive' });
        setIsUploading(false);
        return;
      }

      toast({ title: 'Processing', description: `Uploading ${posts.length} posts...` });
      setProgress(10);

      const { data, error } = await supabase.functions.invoke('getlate-bulk-upload', {
        body: { posts },
      });

      setProgress(100);

      if (error) throw error;

      setResults(data?.results || []);
      
      toast({
        title: 'Upload complete',
        description: `${data?.successful || 0} succeeded, ${data?.failed || 0} failed`,
      });
    } catch (err) {
      console.error('Bulk upload error:', err);
      toast({ title: 'Error', description: 'Failed to upload posts', variant: 'destructive' });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const downloadTemplate = () => {
    const template = `content,media_url,platforms,account_ids,scheduled_for
"Hello world! #test","https://example.com/image.jpg","instagram;tiktok","acc_123;acc_456","2025-01-25T10:00:00Z"
"Another post","","instagram","acc_123",""`;
    
    const blob = new Blob([template], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bulk-upload-template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const successCount = results?.filter(r => r.success).length || 0;
  const failCount = results?.filter(r => !r.success).length || 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Upload className="w-5 h-5" />
          Bulk Upload
        </CardTitle>
        <CardDescription>
          Upload multiple posts at once via CSV file. Maximum 100 posts per upload with optional scheduled publishing date.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv"
          onChange={handleFileSelect}
          className="hidden"
        />

        <div className="flex items-center gap-3">
          <Button
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
          >
            <FileText className="w-4 h-4 mr-2" />
            {isUploading ? 'Uploading...' : 'Select CSV file'}
          </Button>
          <Button variant="outline" onClick={downloadTemplate}>
            <Download className="w-4 h-4 mr-2" />
            Download template
          </Button>
        </div>

        {isUploading && (
          <div className="space-y-2">
            <Progress value={progress} />
            <p className="text-sm text-muted-foreground">Processing posts...</p>
          </div>
        )}

        {results && (
          <div className="space-y-3">
            <div className="flex items-center gap-4">
              <Badge variant="default" className="gap-1">
                <CheckCircle className="w-3 h-3" />
                {successCount} succeeded
              </Badge>
              {failCount > 0 && (
                <Badge variant="destructive" className="gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {failCount} failed
                </Badge>
              )}
            </div>

            {failCount > 0 && (
              <div className="max-h-40 overflow-y-auto space-y-1">
                {results.filter(r => !r.success).map(r => (
                  <div key={r.index} className="text-sm text-destructive flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <span>Row {r.index + 2}: {r.error}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="bg-muted/50 p-3 rounded-lg text-xs text-muted-foreground">
          <p className="font-medium mb-1">CSV format:</p>
          <ul className="list-disc list-inside space-y-0.5">
            <li><code>content</code> - Post content / caption</li>
            <li><code>media_url</code> - URL to image or video</li>
            <li><code>platforms</code> - Platforms separated by ; (instagram;tiktok)</li>
            <li><code>account_ids</code> - Account IDs separated by ;</li>
            <li><code>scheduled_for</code> - ISO date for scheduling (optional)</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
