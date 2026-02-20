interface ResizeOptions {
  width: number;
  height: number;
  fit?: 'contain' | 'cover' | 'fill';
  background?: string;
}

export const SOCIAL_PRESETS = {
  instagram: {
    post: { width: 1080, height: 1080, label: 'Instagram Post', ratio: '1:1' },
    story: { width: 1080, height: 1920, label: 'Instagram Story', ratio: '9:16' },
    reel: { width: 1080, height: 1920, label: 'Instagram Reel', ratio: '9:16' },
  },
  tiktok: {
    video: { width: 1080, height: 1920, label: 'TikTok', ratio: '9:16' },
  },
} as const;

export async function resizeImage(
  imageUrl: string,
  options: ResizeOptions
): Promise<Blob> {
  const { width, height, fit = 'cover', background = '#000000' } = options;

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        reject(new Error('Could not get canvas context'));
        return;
      }

      // Fill background
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, width, height);

      let drawWidth: number;
      let drawHeight: number;
      let offsetX: number;
      let offsetY: number;

      const imgRatio = img.width / img.height;
      const targetRatio = width / height;

      if (fit === 'contain') {
        // Fit entire image within bounds
        if (imgRatio > targetRatio) {
          drawWidth = width;
          drawHeight = width / imgRatio;
        } else {
          drawHeight = height;
          drawWidth = height * imgRatio;
        }
        offsetX = (width - drawWidth) / 2;
        offsetY = (height - drawHeight) / 2;
      } else if (fit === 'cover') {
        // Cover entire area, crop if necessary
        if (imgRatio > targetRatio) {
          drawHeight = height;
          drawWidth = height * imgRatio;
        } else {
          drawWidth = width;
          drawHeight = width / imgRatio;
        }
        offsetX = (width - drawWidth) / 2;
        offsetY = (height - drawHeight) / 2;
      } else {
        // Fill - stretch to fit
        drawWidth = width;
        drawHeight = height;
        offsetX = 0;
        offsetY = 0;
      }

      // Apply high-quality scaling
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);

      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error('Failed to create blob'));
          }
        },
        'image/png',
        1.0
      );
    };

    img.onerror = () => {
      reject(new Error('Failed to load image'));
    };

    img.src = imageUrl;
  });
}

export async function resizeVideo(
  videoUrl: string,
  options: ResizeOptions
): Promise<{ blob: Blob; thumbnail: Blob }> {
  const { width, height, fit = 'cover', background = '#000000' } = options;

  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    video.crossOrigin = 'anonymous';
    video.muted = true;

    video.onloadedmetadata = () => {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        reject(new Error('Could not get canvas context'));
        return;
      }

      const videoRatio = video.videoWidth / video.videoHeight;
      const targetRatio = width / height;

      let drawWidth: number;
      let drawHeight: number;
      let offsetX: number;
      let offsetY: number;

      if (fit === 'contain') {
        if (videoRatio > targetRatio) {
          drawWidth = width;
          drawHeight = width / videoRatio;
        } else {
          drawHeight = height;
          drawWidth = height * videoRatio;
        }
        offsetX = (width - drawWidth) / 2;
        offsetY = (height - drawHeight) / 2;
      } else if (fit === 'cover') {
        if (videoRatio > targetRatio) {
          drawHeight = height;
          drawWidth = height * videoRatio;
        } else {
          drawWidth = width;
          drawHeight = width / videoRatio;
        }
        offsetX = (width - drawWidth) / 2;
        offsetY = (height - drawHeight) / 2;
      } else {
        drawWidth = width;
        drawHeight = height;
        offsetX = 0;
        offsetY = 0;
      }

      // Create thumbnail from first frame
      video.currentTime = 0;
      
      video.onseeked = () => {
        ctx.fillStyle = background;
        ctx.fillRect(0, 0, width, height);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(video, offsetX, offsetY, drawWidth, drawHeight);

        canvas.toBlob(
          (thumbnailBlob) => {
            if (!thumbnailBlob) {
              reject(new Error('Failed to create thumbnail'));
              return;
            }

            // For video, we return the original video blob with metadata
            // since client-side video transcoding is complex
            // In production, you'd use FFmpeg via WASM or a server-side solution
            fetch(videoUrl)
              .then(res => res.blob())
              .then(videoBlob => {
                resolve({
                  blob: videoBlob,
                  thumbnail: thumbnailBlob,
                });
              })
              .catch(reject);
          },
          'image/png',
          1.0
        );
      };
    };

    video.onerror = () => {
      reject(new Error('Failed to load video'));
    };

    video.src = videoUrl;
    video.load();
  });
}

export async function downloadBlob(blob: Blob, filename: string) {
  // On mobile, try Web Share API to allow saving to gallery
  if (navigator.share && navigator.canShare) {
    try {
      const file = new File([blob], filename, { type: blob.type });
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: filename });
        return;
      }
    } catch (err) {
      // User cancelled or API not available, fall through to regular download
      if ((err as Error).name !== 'AbortError') {
        console.warn('Web Share failed, falling back to download:', err);
      } else {
        return; // User cancelled, don't download
      }
    }
  }
  // Fallback: regular download
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

