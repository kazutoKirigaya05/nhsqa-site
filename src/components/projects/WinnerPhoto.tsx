import Image from "next/image";

type Props = { src: string; width: number; height: number; alt: string; caption: string; priority?: boolean };

// A printed photo pinned at an angle, with a round winner stamp over one corner.
export function WinnerPhoto({ src, width, height, alt, caption, priority }: Props) {
  return (
    <figure className="winner-photo">
      <div className="winner-frame">
        <Image src={src} width={width} height={height} alt={alt} priority={priority} sizes="(max-width: 860px) 92vw, 560px" />
        <figcaption>{caption}</figcaption>
      </div>
      <div className="winner-stamp" aria-hidden="true">
        <span>Congressional</span>
        <b>Winner</b>
        <span>App Challenge</span>
      </div>
    </figure>
  );
}
