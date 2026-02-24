import Link from "next/link";
import { ciphers } from "@/lib/ciphers";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";

export default function Home() {
  return (
    <div className="animate-fade-in">
      {/* Hero */}
      <div className="mb-10">
        <h1 className="text-3xl font-bold tracking-tight mb-2">
          Classic Cipher Decryptor
        </h1>
        <p className="text-muted-foreground text-[0.95rem] leading-relaxed max-w-lg">
          Explore and experiment with five classical encryption algorithms.
          Encrypt and decrypt text interactively — all running right in your
          browser.
        </p>
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {ciphers.map((cipher) => (
          <Link
            key={cipher.slug}
            href={`/cipher/${cipher.slug}`}
            className="no-underline group"
          >
            <Card className="h-full transition-colors hover:bg-card/80 hover:border-border/60">
              <CardHeader className="pb-2">
                <CardTitle className="text-[0.95rem] tracking-tight">
                  {cipher.name}
                </CardTitle>
                <CardDescription className="text-[0.8rem] leading-relaxed line-clamp-3">
                  {cipher.description}
                </CardDescription>
              </CardHeader>
              <CardFooter className="pt-0">
                <span className="text-xs text-muted-foreground group-hover:text-foreground/60 transition-colors">
                  Open →
                </span>
              </CardFooter>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
