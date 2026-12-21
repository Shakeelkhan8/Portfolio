import Image from "next/image";
import { profilePhoto } from "@/config/profile-photo";
import { cn } from "@/lib/utils";

type PortraitProps = {
  className?: string;
  /** Preload when the portrait is in the first screen of the page. */
  preload?: boolean;
};

/** The owner's photo, as a plain <img> in the HTML so crawlers can find it. */
export function Portrait({ className, preload = false }: PortraitProps) {
  return (
    <Image
      src={profilePhoto.src}
      width={profilePhoto.width}
      height={profilePhoto.height}
      alt={profilePhoto.alt}
      preload={preload}
      sizes="(min-width: 1024px) 224px, 176px"
      className={cn(
        "aspect-square w-44 rounded-2xl border border-foreground/10 object-cover lg:w-56",
        className,
      )}
    />
  );
}
