import { useState, type ImgHTMLAttributes } from 'react';

const fallbackImage = '/images/model-gt.jpg';

type VehicleImageProps = ImgHTMLAttributes<HTMLImageElement> & {
  src: string;
};

export function VehicleImage({ src, ...props }: VehicleImageProps) {
  const [failedSource, setFailedSource] = useState<string | null>(null);
  const displaySource = failedSource === src ? fallbackImage : src;

  return (
    <img
      {...props}
      src={displaySource}
      onError={() => {
        if (displaySource !== fallbackImage) setFailedSource(src);
      }}
    />
  );
}
