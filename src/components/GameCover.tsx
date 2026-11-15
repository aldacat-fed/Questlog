import { useState } from "react";
import { useLanguage } from "../hooks/useLanguage";
import { localCoverPaths } from "../utils/cover";

interface GameCoverProps {
  title: string;
  coverUrl: string;
}

export default function GameCover({ title, coverUrl }: GameCoverProps) {
  const sources = [...localCoverPaths(title), coverUrl].filter(Boolean);

  return <CoverImage key={sources.join("|")} title={title} sources={sources} />;
}

interface CoverImageProps {
  title: string;
  sources: string[];
}

function CoverImage({ title, sources }: CoverImageProps) {
  const { t } = useLanguage();
  const [index, setIndex] = useState(0);

  if (index >= sources.length) {
    return (
      <div className="cover cover--empty" aria-label={t("cover.none", { title })}>
        <span>{title.slice(0, 2)}</span>
      </div>
    );
  }

  return (
    <img
      className="cover"
      src={sources[index]}
      alt={t("cover.alt", { title })}
      loading="lazy"
      onError={() => setIndex((i) => i + 1)}
    />
  );
}