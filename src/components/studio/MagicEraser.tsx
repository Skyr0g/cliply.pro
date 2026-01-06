import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { Eraser, Undo2, RotateCcw, Loader2, Download, ZoomIn, ZoomOut } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface MagicEraserProps {
  imageUrl: string;
  onComplete: (resultUrl: string) => void;
  onCancel: () => void;
}

export const MagicEraser = React.forwardRef<HTMLDivElement, MagicEraserProps>(
  ({ imageUrl, onComplete, onCancel }, ref) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const maskCanvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  const [isDrawing, setIsDrawing] = useState(false);
  const [brushSize, setBrushSize] = useState(30);
  const [isProcessing, setIsProcessing] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageLoadError, setImageLoadError] = useState<string | null>(null);
  const [history, setHistory] = useState<ImageData[]>([]);
  const [zoom, setZoom] = useState(1);
  const [originalImage, setOriginalImage] = useState<HTMLImageElement | null>(null);

  // Load the image
  useEffect(() => {
    let cancelled = false;

    const loadIntoImageElement = (src: string, revokeObjectUrl?: string) => {
      const img = new Image();
      img.onload = () => {
        if (cancelled) return;
        setOriginalImage(img);
        initializeCanvases(img);
        setImageLoaded(true);
        if (revokeObjectUrl) URL.revokeObjectURL(revokeObjectUrl);
      };
      img.onerror = () => {
        if (cancelled) return;
        setImageLoadError('Nie udało się załadować obrazu do edycji.');
        setImageLoaded(false);
        toast.error('Failed to load image');
        if (revokeObjectUrl) URL.revokeObjectURL(revokeObjectUrl);
      };
      img.src = src;
    };

    const loadImage = async () => {
      setImageLoaded(false);
      setImageLoadError(null);

      // If we already have a data URL, load directly (no CORS)
      if (imageUrl.startsWith('data:')) {
        loadIntoImageElement(imageUrl);
        return;
      }

      // 1) Try direct fetch (works when CORS allows it)
      try {
        const response = await fetch(imageUrl);
        if (!response.ok) throw new Error(`Failed to fetch image (${response.status})`);

        const blob = await response.blob();
        const blobUrl = URL.createObjectURL(blob);
        loadIntoImageElement(blobUrl, blobUrl);
        return;
      } catch (error) {
        console.warn('Direct image fetch failed, falling back to backend proxy:', error);
      }

      // 2) Fallback: fetch through backend proxy (avoids browser CORS)
      try {
        const { data, error } = await supabase.functions.invoke('fetch-image', {
          body: { url: imageUrl },
        });

        if (error) throw error;
        if (!data?.dataUrl || typeof data.dataUrl !== 'string') {
          throw new Error('No image returned from proxy');
        }

        loadIntoImageElement(data.dataUrl);
      } catch (error) {
        console.error('Error loading image:', error);
        setImageLoadError('Nie udało się załadować obrazu do edycji.');
        toast.error('Failed to load image');
      }
    };

    loadImage();

    return () => {
      cancelled = true;
    };
  }, [imageUrl]);

  const initializeCanvases = (img: HTMLImageElement) => {
    const canvas = canvasRef.current;
    const maskCanvas = maskCanvasRef.current;
    if (!canvas || !maskCanvas) return;

    // Calculate dimensions to fit in container while maintaining aspect ratio
    const maxWidth = 800;
    const maxHeight = 600;
    let width = img.width;
    let height = img.height;

    if (width > maxWidth || height > maxHeight) {
      const ratio = Math.min(maxWidth / width, maxHeight / height);
      width = Math.floor(width * ratio);
      height = Math.floor(height * ratio);
    }

    canvas.width = width;
    canvas.height = height;
    maskCanvas.width = width;
    maskCanvas.height = height;

    const ctx = canvas.getContext('2d');
    const maskCtx = maskCanvas.getContext('2d');
    
    if (ctx) {
      ctx.drawImage(img, 0, 0, width, height);
    }
    
    if (maskCtx) {
      maskCtx.fillStyle = 'black';
      maskCtx.fillRect(0, 0, width, height);
      // Save initial state
      const initialState = maskCtx.getImageData(0, 0, width, height);
      setHistory([initialState]);
    }
  };

  const saveToHistory = useCallback(() => {
    const maskCanvas = maskCanvasRef.current;
    if (!maskCanvas) return;
    
    const maskCtx = maskCanvas.getContext('2d');
    if (!maskCtx) return;
    
    const currentState = maskCtx.getImageData(0, 0, maskCanvas.width, maskCanvas.height);
    setHistory(prev => [...prev.slice(-10), currentState]); // Keep last 10 states
  }, []);

  const undo = useCallback(() => {
    if (history.length <= 1) return;
    
    const maskCanvas = maskCanvasRef.current;
    if (!maskCanvas) return;
    
    const maskCtx = maskCanvas.getContext('2d');
    if (!maskCtx) return;
    
    const newHistory = history.slice(0, -1);
    const previousState = newHistory[newHistory.length - 1];
    
    if (previousState) {
      maskCtx.putImageData(previousState, 0, 0);
      setHistory(newHistory);
    }
  }, [history]);

  const resetMask = useCallback(() => {
    const maskCanvas = maskCanvasRef.current;
    if (!maskCanvas) return;
    
    const maskCtx = maskCanvas.getContext('2d');
    if (!maskCtx) return;
    
    maskCtx.fillStyle = 'black';
    maskCtx.fillRect(0, 0, maskCanvas.width, maskCanvas.height);
    
    const initialState = maskCtx.getImageData(0, 0, maskCanvas.width, maskCanvas.height);
    setHistory([initialState]);
  }, []);

  const getCanvasCoordinates = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;

    const rect = canvas.getBoundingClientRect();
    let clientX: number, clientY: number;

    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  };

  const draw = useCallback((x: number, y: number) => {
    const maskCanvas = maskCanvasRef.current;
    if (!maskCanvas) return;

    const maskCtx = maskCanvas.getContext('2d');
    if (!maskCtx) return;

    maskCtx.fillStyle = 'white';
    maskCtx.beginPath();
    maskCtx.arc(x, y, brushSize / 2, 0, Math.PI * 2);
    maskCtx.fill();
  }, [brushSize]);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDrawing(true);
    const coords = getCanvasCoordinates(e);
    if (coords) draw(coords.x, coords.y);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDrawing) return;
    const coords = getCanvasCoordinates(e);
    if (coords) draw(coords.x, coords.y);
  };

  const handleMouseUp = () => {
    if (isDrawing) {
      setIsDrawing(false);
      saveToHistory();
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    e.preventDefault();
    setIsDrawing(true);
    const coords = getCanvasCoordinates(e);
    if (coords) draw(coords.x, coords.y);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    e.preventDefault();
    if (!isDrawing) return;
    const coords = getCanvasCoordinates(e);
    if (coords) draw(coords.x, coords.y);
  };

  const handleTouchEnd = () => {
    if (isDrawing) {
      setIsDrawing(false);
      saveToHistory();
    }
  };

  const getMaskAsBase64 = (): string | null => {
    const maskCanvas = maskCanvasRef.current;
    if (!maskCanvas) return null;
    return maskCanvas.toDataURL('image/png');
  };

  const getImageAsBase64 = (): string | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    return canvas.toDataURL('image/png');
  };

  const handleErase = async () => {
    const maskData = getMaskAsBase64();
    const imageData = getImageAsBase64();
    
    if (!maskData || !imageData) {
      toast.error('Failed to prepare image data');
      return;
    }

    // Check if any area is marked for removal
    const maskCanvas = maskCanvasRef.current;
    if (maskCanvas) {
      const maskCtx = maskCanvas.getContext('2d');
      if (maskCtx) {
        const data = maskCtx.getImageData(0, 0, maskCanvas.width, maskCanvas.height);
        const hasWhitePixels = data.data.some((val, i) => i % 4 === 0 && val > 200);
        if (!hasWhitePixels) {
          toast.error('Please mark the area you want to remove');
          return;
        }
      }
    }

    setIsProcessing(true);

    try {
      const { data, error } = await supabase.functions.invoke('magic-eraser', {
        body: {
          imageBase64: imageData,
          maskBase64: maskData,
        },
      });

      if (error) throw error;

      if (data?.imageUrl) {
        onComplete(data.imageUrl);
        toast.success('Object removed successfully!');
      } else {
        throw new Error('No image returned from API');
      }
    } catch (error) {
      console.error('Magic eraser error:', error);
      toast.error('Failed to remove object. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4"
    >
      <div className="bg-card border border-border rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Eraser className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-foreground">Magic Eraser</h2>
              <p className="text-sm text-muted-foreground">Paint over objects to remove them</p>
            </div>
          </div>
          <Button variant="ghost" onClick={onCancel} disabled={isProcessing}>
            Cancel
          </Button>
        </div>

        {/* Canvas Area */}
        <div className="flex-1 overflow-auto p-4 bg-muted/30">
          <div
            ref={containerRef}
            className="relative mx-auto flex items-center justify-center"
            style={{ transform: `scale(${zoom})`, transformOrigin: 'center' }}
          >
            {imageLoadError ? (
              <div className="flex items-center justify-center h-96 text-sm text-muted-foreground">
                {imageLoadError}
              </div>
            ) : (
              <div className="relative inline-block">
                {/* Main canvas with image */}
                <canvas
                  ref={canvasRef}
                  className={`rounded-lg shadow-lg cursor-crosshair ${
                    !imageLoaded ? 'opacity-0 pointer-events-none' : ''
                  }`}
                  onMouseDown={handleMouseDown}
                  onMouseMove={handleMouseMove}
                  onMouseUp={handleMouseUp}
                  onMouseLeave={handleMouseUp}
                  onTouchStart={handleTouchStart}
                  onTouchMove={handleTouchMove}
                  onTouchEnd={handleTouchEnd}
                />
                {/* Mask overlay - semi-transparent red */}
                <canvas
                  ref={maskCanvasRef}
                  className={`absolute inset-0 pointer-events-none rounded-lg ${
                    !imageLoaded ? 'opacity-0' : ''
                  }`}
                  style={{
                    mixBlendMode: 'multiply',
                    opacity: 0.5,
                    filter: 'hue-rotate(320deg) saturate(3)',
                  }}
                />

                {!imageLoaded && (
                  <div className="absolute inset-0 flex items-center justify-center rounded-lg bg-background/20">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Controls */}
        <div className="p-4 border-t border-border space-y-4">
          {/* Brush Size */}
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-foreground min-w-24">Brush Size:</span>
            <Slider
              value={[brushSize]}
              onValueChange={(v) => setBrushSize(v[0])}
              min={5}
              max={100}
              step={1}
              className="flex-1 max-w-xs"
            />
            <span className="text-sm text-muted-foreground w-12">{brushSize}px</span>
          </div>

          {/* Zoom Controls */}
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-foreground min-w-24">Zoom:</span>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setZoom(z => Math.max(0.5, z - 0.25))}
                disabled={zoom <= 0.5}
              >
                <ZoomOut className="w-4 h-4" />
              </Button>
              <span className="text-sm text-muted-foreground w-16 text-center">{Math.round(zoom * 100)}%</span>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setZoom(z => Math.min(2, z + 0.25))}
                disabled={zoom >= 2}
              >
                <ZoomIn className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={undo}
                disabled={history.length <= 1 || isProcessing}
              >
                <Undo2 className="w-4 h-4 mr-2" />
                Undo
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={resetMask}
                disabled={isProcessing}
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                Reset
              </Button>
            </div>

            <Button
              onClick={handleErase}
              disabled={isProcessing || !imageLoaded}
              className="bg-gradient-primary"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Eraser className="w-4 h-4 mr-2" />
                  Remove Objects
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </motion.div>
  );
  }
);

MagicEraser.displayName = 'MagicEraser';
