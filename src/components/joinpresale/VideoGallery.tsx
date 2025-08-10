import { Card } from '@/components/ui/card'

interface VideoGalleryProps {
  videos: string[]
  activeVideo: string
  onSelect: (v: string) => void
}

const VideoGallery = ({ videos, activeVideo, onSelect }: VideoGalleryProps) => (
  <Card className="cyber-panel p-4">
    <div className="space-y-2">
      <div className="aspect-video w-full">
        <iframe
          className="w-full h-full"
          src={`https://www.youtube.com/embed/${activeVideo}`}
          title="YouTube video player"
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        ></iframe>
      </div>
      <div className="flex justify-center gap-2 pt-2">
        {videos.map((v) => (
          <img
            key={v}
            onClick={() => onSelect(v)}
            src={`https://img.youtube.com/vi/${v}/default.jpg`}
            className="w-24 h-16 object-cover cursor-pointer rounded-md cyber-border hover:cyber-border-yellow"
            alt="thumb"
          />
        ))}
      </div>
    </div>
  </Card>
)

export default VideoGallery
