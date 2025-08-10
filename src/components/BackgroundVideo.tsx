import { useEffect, useRef, useState } from 'react';

interface BackgroundVideoProps {
  videos: readonly string[];
}

const BackgroundVideo = ({ videos }: BackgroundVideoProps) => {
  const [index, setIndex] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);

  const handleEnded = () => {
    setIndex((prev) => (prev + 1) % videos.length);
  };

  useEffect(() => {
    const video = videoRef.current;
    if (video) {
      video.load();
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {});
      }
    }
  }, [index]);

  return (
    <div className="absolute inset-0 -z-10">
      <video
        ref={videoRef}
        className="h-full w-full object-cover"
        autoPlay
        muted
        playsInline
        onEnded={videos.length > 1 ? handleEnded : undefined}
        loop={videos.length === 1}
      >
        <source src={videos[index]} type="video/mp4" />
      </video>
      <div className="absolute inset-0 bg-cyber-dark/60" />
    </div>
  );
};

export default BackgroundVideo;
