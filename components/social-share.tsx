"use client";

import { Facebook, Linkedin, Twitter } from 'lucide-react';

const networks = [
  {
    name: 'X',
    icon: Twitter,
    href: (url: string, title: string) =>
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`
  },
  {
    name: 'LinkedIn',
    icon: Linkedin,
    href: (url: string) =>
      `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`
  },
  {
    name: 'Facebook',
    icon: Facebook,
    href: (url: string) =>
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`
  }
];

type Props = {
  url: string;
  title: string;
  className?: string;
};

export function SocialShare({ url, title, className }: Props) {
  return (
    <div className={className} aria-label="Share">
      <span className="text-sm font-medium text-muted-foreground">Share</span>
      <div className="mt-2 flex items-center gap-2">
        {networks.map((network) => (
          <a
            key={network.name}
            href={network.href(url, title)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-muted-foreground transition hover:text-foreground"
          >
            <network.icon className="h-4 w-4" aria-hidden />
            <span className="sr-only">Share on {network.name}</span>
          </a>
        ))}
      </div>
    </div>
  );
}
