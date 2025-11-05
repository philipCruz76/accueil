import Image from "next/image";

type SvgIconProps = {
  src: string;
  alt: string;
  width: number;
  height: number;
  className: string;
};

export default function SvgIcon({
  src,
  alt,
  width,
  height,
  className = "",
}: SvgIconProps) {
  return (
    <Image
      src={src}
      alt={alt}
      width={width}
      height={height}
      className={`${className}`}
    />
  );
}
