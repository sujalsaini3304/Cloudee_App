// hooks/useImageCompressor.ts
import { useState } from 'react';
import { Image } from 'react-native-compressor';
import RNFS from 'react-native-fs';

const useImageCompressor = () => {
  const [isCompressing, setIsCompressing] = useState(false);

  // Threshold: Only compress if image is larger than this (in KB)
  const SIZE_THRESHOLD_KB = 800;

  // Utility: Get file size in KB
  const getFileSizeKB = async (uri: string) => {
    try {
      const stat = await RNFS.stat(uri);
      return Math.round(stat.size / 1024);
    } catch (e) {
      console.warn('Error getting file size:', e);
      return Infinity; // Treat as large if unknown
    }
  };

  // Main compression function
  const compressImage = async (uri: string): Promise<string> => {
    setIsCompressing(true);

    try {
      const originalSizeKB = await getFileSizeKB(uri);
      console.log(`Original size: ${originalSizeKB} KB`);

      // Skip compression if under threshold
      if (originalSizeKB <= SIZE_THRESHOLD_KB) {
        console.log('Skipping compression: Already under limit');
        return uri;
      }

      // Compress with high quality (near-lossless)
      const compressedUri = await Image.compress(uri, {
        compressionMethod: 'auto', // platform-optimized
        quality: 0.85,             // visually lossless, 60–80% smaller
        maxWidth: 1920,            // resize only if very large
        maxHeight: 1920,
      });

      const compressedSizeKB = await getFileSizeKB(compressedUri);
      console.log(`Compressed size: ${compressedSizeKB} KB`);

      return compressedUri;
    } catch (error) {
      console.error('Compression failed:', error);
      return uri;
    } finally {
      setIsCompressing(false);
    }
  };

  return { compressImage, isCompressing };
};

export default useImageCompressor;
